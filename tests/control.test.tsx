import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AlarmList } from "@/components/ui/alarm-list";
import { AnalogValue } from "@/components/ui/analog-value";
import { EquipmentStatus } from "@/components/ui/equipment-status";
import { LadderDiagram } from "@/components/ui/ladder-diagram";
import { NetworkMap } from "@/components/ui/network-map";
import { Procedure } from "@/components/ui/procedure";
import { SequenceChart } from "@/components/ui/sequence-chart";
import { SetpointField } from "@/components/ui/setpoint-field";
import { SignalRecorder } from "@/components/ui/signal-recorder";
import { TrendLine } from "@/components/ui/trend-line";
import { expectReadable } from "./setup";

it("says a reading, and which limit it is past", async () => {
  const { rerender } = render(
    <AnalogValue label="Bearing" unit="°C" value={71} normal={[45, 75]} limits={{ high: 85, highHigh: 95 }} />,
  );
  const meter = screen.getByRole("meter", { name: "Bearing" });
  const calm = meter.getAttribute("aria-valuetext")!;
  expect(calm).toContain("71");
  rerender(<AnalogValue label="Bearing" unit="°C" value={97} normal={[45, 75]} limits={{ high: 85, highHigh: 95 }} />);
  expect(meter.getAttribute("aria-valuetext")).not.toBe(calm.replace("71", "97"));
  rerender(<AnalogValue label="Bearing" unit="°C" value={null} />);
  expect(meter.getAttribute("aria-valuetext")).not.toContain("null");
  await expectReadable();
});

it("reads a trend with the arrow keys, and says where nothing was measured", async () => {
  const user = userEvent.setup();
  render(
    <TrendLine
      label="Level"
      unit="%"
      points={[40, 50, null, 60].map((value, index) => ({ at: index * 60_000, value }))}
    />,
  );
  await expectReadable();
  const plot = screen.getByLabelText("Level");
  const said = () => plot.getAttribute("aria-valuetext");
  plot.focus();
  await user.keyboard("{Home}");
  expect(said()).toContain("40");
  await user.keyboard("{ArrowRight}");
  expect(said()).toContain("50");
  await user.keyboard("{End}");
  expect(said()).toContain("60");
});

it("puts the most urgent new alarm on top, and acknowledges one or all", async () => {
  const user = userEvent.setup();
  const seen = vi.fn();
  render(
    <AlarmList
      onAcknowledge={seen}
      alarms={[
        { id: "low", name: "Service due", priority: "low" },
        { id: "old", name: "Old news", priority: "urgent", acknowledged: true },
        { id: "hot", name: "Too hot", priority: "urgent" },
      ]}
    />,
  );
  await expectReadable();
  const rows = within(screen.getByRole("list")).getAllByRole("listitem");
  expect(rows.map((row) => /Too hot|Service due|Old news/.exec(row.textContent!)![0])).toEqual([
    "Too hot",
    "Service due",
    "Old news",
  ]);
  await user.click(screen.getByRole("button", { name: "Acknowledge: Too hot" }));
  expect(seen).toHaveBeenLastCalledWith(["hot"]);
  await user.click(screen.getByRole("button", { name: "Acknowledge all" }));
  expect(seen).toHaveBeenLastCalledWith(["hot", "low"]);
});

it("says what a machine does, also when only its mark shows", async () => {
  render(<EquipmentStatus markOnly label="Pump 2" state="fault" />);
  expect(document.body.textContent).toContain("Pump 2");
  expect(screen.getByRole("status").textContent).toMatch(/fault/i);
  await expectReadable();
});

it("checks a setpoint, shows it, and only then sends it", async () => {
  const user = userEvent.setup();
  const send = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
  render(<SetpointField label="Speed" unit="rpm" value={1000} min={600} max={1800} onSend={send} />);
  await expectReadable();
  const field = screen.getByRole("textbox", { name: "Speed" });
  await user.type(field, "5000{Enter}");
  expect(document.body.textContent).toContain("Between 600 rpm and 1,800 rpm");
  await user.clear(field);
  await user.type(field, "1200{Enter}");
  expect(send).not.toHaveBeenCalled();
  expect(screen.getByRole("group", { name: "Review: Speed" }).textContent).toContain("+200 rpm");
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "Send 1,200 rpm" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("not sent"));
  await user.click(screen.getByRole("button", { name: "Send 1,200 rpm" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Sent: Speed 1,200 rpm"));
  expect(send).toHaveBeenCalledTimes(2);
});

it("tells each rung as a sentence", async () => {
  render(
    <LadderDiagram
      label="Pump control"
      on={["Start"]}
      rungs={[{ id: "a", when: [{ tag: "Start" }, { tag: "Stop", not: true }], then: { tag: "Pump" } }]}
    />,
  );
  const rung = screen.getByRole("listitem");
  for (const tag of ["Start", "Stop", "Pump"]) expect(rung.querySelector(".sr-only")!.textContent).toContain(tag);
  await expectReadable();
});

it("marks the step a sequence is at", async () => {
  render(
    <SequenceChart
      at="fill"
      steps={[
        { id: "wait", name: "Wait", until: "Tank in place", met: true },
        { id: "fill", name: "Fill", until: "Full", met: false },
      ]}
    />,
  );
  expect(document.querySelector("[aria-current=step]")!.textContent).toContain("Fill");
  await expectReadable();
});

it("names what a device is connected to, and picks it", async () => {
  const user = userEvent.setup();
  const pick = vi.fn();
  render(
    <NetworkMap
      onPick={pick}
      zones={[
        { id: "a", name: "Office", nodes: [{ id: "one", name: "Server" }] },
        { id: "b", name: "Floor", nodes: [{ id: "two", name: "Line 1", down: true }] },
      ]}
      links={[{ from: "one", to: "two", state: "down" }]}
    />,
  );
  await expectReadable();
  const node = screen.getByRole("button", { name: /^Line 1/ });
  expect(node.textContent).toMatch(/No answer.*Server/);
  await user.click(node);
  expect(pick).toHaveBeenLastCalledWith("two");
  expect(node.getAttribute("aria-pressed")).toBe("true");
});

it("holds a procedure back until everything is met", async () => {
  const user = userEvent.setup();
  const steps = (met: boolean) => [
    { id: "vent", title: "Vent", needs: [{ label: "Pressure", target: "under 1 bar", value: "2 bar", met }] },
    { id: "open", title: "Open the lid" },
  ];
  const { rerender } = render(<Procedure steps={steps(false)} />);
  await expectReadable();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next step" }).disabled).toBe(true);
  rerender(<Procedure steps={steps(true)} />);
  await user.click(screen.getByRole("button", { name: "Next step" }));
  await waitFor(() => expect(document.activeElement!.textContent).toContain("Open the lid"));
  await user.click(screen.getByRole("button", { name: "Finish" }));
  expect(document.body.textContent).toContain("All steps are done");
});

it("reads every signal at one moment", async () => {
  const user = userEvent.setup();
  render(
    <SignalRecorder
      label="Stop"
      from={0}
      to={100}
      signals={[
        {
          id: "motor",
          name: "Motor",
          changes: [
            [0, true],
            [50, false],
          ],
        },
      ]}
    />,
  );
  await expectReadable();
  const line = screen.getByLabelText("Stop");
  line.focus();
  await user.keyboard("{Home}");
  expect(line.getAttribute("aria-valuetext")).toContain("Motor on");
  await user.keyboard("{End}");
  expect(line.getAttribute("aria-valuetext")).toContain("Motor off");
});
