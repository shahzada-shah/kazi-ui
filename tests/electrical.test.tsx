import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { BodePlot } from "@/components/ui/bode-plot";
import { BreakerPanel } from "@/components/ui/breaker-panel";
import { CircuitDiagram } from "@/components/ui/circuit-diagram";
import { EngineeringInput, nearestPart } from "@/components/ui/engineering-input";
import { OneLineDiagram } from "@/components/ui/one-line-diagram";
import { Oscilloscope } from "@/components/ui/oscilloscope";
import { readLogic } from "@/components/ui/parts/logic";
import { readQuantity, writeQuantity } from "@/components/ui/parts/quantity";
import { PhasorDiagram } from "@/components/ui/phasor-diagram";
import { Pinout } from "@/components/ui/pinout";
import { ResistorCode } from "@/components/ui/resistor-code";
import { TruthTable } from "@/components/ui/truth-table";
import { expectReadable } from "./setup";

it("writes and reads numbers the way engineers do", () => {
  expect(writeQuantity(4700, "Ω")).toBe("4.7 kΩ");
  expect(writeQuantity(0.0001, "F")).toBe("100 µF");
  expect(writeQuantity(999_999, "Hz")).toBe("1 MHz");
  expect(writeQuantity(-0.5, "V")).toBe("−500 mV");
  expect(writeQuantity(0, "V")).toBe("0 V");
  for (const [text, value] of [
    ["4.7k", 4700],
    ["4k7", 4700],
    ["4,7 k", 4700],
    ["4R7", 4.7],
    ["1e3", 1000],
    ["-2", -2],
    ["2M ohm", 2_000_000],
  ] as const)
    expect(readQuantity(text, "Ω"), text).toBeCloseTo(value, 9);
  expect(readQuantity("220nF", "F")).toBeCloseTo(220e-9, 15);
  expect(readQuantity("10 uF", "F")).toBeCloseTo(10e-6, 12);
  for (const text of ["", "k", "4.7x", "1.2.3", "four"]) expect(readQuantity(text), text).toBeNull();
});

it("lists the parts of a circuit, and lets the ones with a press be pressed", async () => {
  const user = userEvent.setup();
  const press = vi.fn();
  const parts = [
    { id: "s", kind: "switch", from: [0, 0], to: [2, 0], name: "S1" },
    { id: "r", kind: "resistor", from: [2, 0], to: [4, 0], name: "R1", value: 330 },
  ] as const;
  const { rerender } = render(<CircuitDiagram parts={parts} closed={["s"]} />);
  expect(screen.getAllByRole("listitem").map((each) => each.textContent)).toEqual([
    "S1, switch, closed",
    "R1, resistor, 330 Ω",
  ]);
  await expectReadable();
  rerender(<CircuitDiagram parts={parts} onPartPress={press} />);
  await expectReadable();
  screen.getByRole("button", { name: "S1, switch, open" }).focus();
  await user.keyboard("{Enter}");
  expect(press).toHaveBeenLastCalledWith("s");
  rerender(<CircuitDiagram />);
  expect(document.body.textContent).toContain("No parts");
});

it("cuts off everything under an open breaker", async () => {
  render(
    <OneLineDiagram
      open={["q1"]}
      source={{
        id: "g",
        kind: "grid",
        name: "Grid",
        feeds: [
          { id: "q1", kind: "breaker", name: "Q1", feeds: [{ id: "a", kind: "load", name: "Crane" }] },
          { id: "b", kind: "load", name: "Ramp" },
        ],
      }}
    />,
  );
  await expectReadable();
  screen.getByText("Q1, breaker, open, no power");
  screen.getByText("Crane, load, no power");
  screen.getByText("Ramp, load, has power");
});

it("reads all channels at one moment, and hides one", async () => {
  const user = userEvent.setup();
  render(
    <Oscilloscope
      timePerDivision={1}
      channels={[
        { id: "a", name: "Ramp", samples: [0, 10] },
        { id: "b", name: "Flat", signal: () => 2 },
      ]}
    />,
  );
  await expectReadable();
  const plot = screen.getByLabelText("Oscilloscope");
  plot.focus();
  await user.keyboard("{End}");
  expect(plot.getAttribute("aria-valuetext")).toBe("10 s: Ramp 10 V, Flat 2 V");
  await user.click(screen.getByRole("button", { name: /Flat/ }));
  expect(plot.getAttribute("aria-valuetext")).not.toContain("Flat");
});

it("reads gain and phase at a frequency", async () => {
  const user = userEvent.setup();
  render(
    <BodePlot
      label="Filter"
      points={[
        { hertz: 10, gain: 0, phase: 0 },
        { hertz: 1000, gain: -3, phase: -45 },
      ]}
    />,
  );
  await expectReadable();
  const plot = screen.getByLabelText("Filter");
  plot.focus();
  await user.keyboard("{End}");
  expect(plot.getAttribute("aria-valuetext")).toBe("1 kHz, −3 dB, −45°");
});

it("says each phasor with an angle between −180 and 180", async () => {
  render(<PhasorDiagram phasors={[{ id: "c", name: "L3", size: 230, angle: 240, unit: "V" }]} />);
  await expectReadable();
  screen.getByRole("img", { name: "Phasor diagram: L3 230 V at −120°" });
});

it("switches circuits, and leaves them alone when it is only to look at", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const circuits = [
    { id: "a", name: "Kitchen", amps: 20, load: 18 },
    { id: "b", name: "Lights", amps: 10, load: 2 },
  ];
  const { rerender } = render(<BreakerPanel circuits={circuits} onOffChange={change} />);
  await expectReadable();
  expect(document.body.textContent).toContain("20 A in use");
  await user.click(screen.getByRole("switch", { name: /Kitchen/ }));
  expect(change).toHaveBeenLastCalledWith(["a"]);
  expect(document.body.textContent).toContain("2 A in use");
  expect(screen.getByRole("switch", { name: /Kitchen/ }).getAttribute("aria-checked")).toBe("false");
  change.mockClear();
  rerender(<BreakerPanel readOnly circuits={circuits} onOffChange={change} />);
  await user.click(screen.getByRole("switch", { name: /Lights/ }));
  expect(change).not.toHaveBeenCalled();
});

it("counts the pins of a chip down and up again, and of a header from side to side", async () => {
  const user = userEvent.setup();
  const pins = ["A", "B", "C", "D"].map((name) => ({ name, note: `Note ${name}` }));
  const names = () =>
    screen
      .getAllByRole("button")
      .map((each) => /Pin (\d)/.exec(each.ariaLabel ?? each.getAttribute("aria-label")!)![1]);
  const { rerender } = render(<Pinout pins={pins} />);
  await expectReadable();
  expect(names()).toEqual(["1", "4", "2", "3"]);
  await user.click(screen.getByRole("button", { name: /Pin 3/ }));
  expect(document.body.textContent).toContain("Note C");
  rerender(<Pinout layout="header" pins={pins} />);
  expect(names()).toEqual(["1", "2", "3", "4"]);
  rerender(<Pinout pins={pins.slice(0, 3)} />);
  expect(names().sort()).toEqual(["1", "2", "3"]);
});

it("reads logic in words and in signs", () => {
  const at = (text: string, on: Record<string, boolean>) => readLogic(text)?.at(on);
  expect(at("A OR B AND C", { A: true })).toBe(true);
  expect(at("(A OR B) AND C", { A: true })).toBe(false);
  expect(at("!A & (B ^ C)", { B: true })).toBe(true);
  expect(at("A NAND B", { A: true, B: true })).toBe(false);
  expect(at("NOT NOT A", { A: true })).toBe(true);
  for (const bad of ["", "A AND", "(A", "A B", "A $ B", ")"]) expect(readLogic(bad), bad).toBeNull();
});

it("marks the row of the inputs that are on", async () => {
  const user = userEvent.setup();
  render(<TruthTable outputs={[{ name: "Sum", when: "A XOR B" }]} />);
  await expectReadable();
  const current = () => document.querySelector("tr[aria-current]")!.textContent;
  expect(current()).toBe("000");
  await user.click(screen.getByRole("button", { name: "B" }));
  expect(current()).toBe("011");
  await user.click(screen.getByRole("button", { name: "A" }));
  expect(current()).toBe("110");
});

it("says which logic it cannot read", () => {
  render(
    <TruthTable
      outputs={[
        { name: "Good", when: "A" },
        { name: "Bad", when: "A AND" },
      ]}
    />,
  );
  expect(document.body.textContent).toContain("Cannot read: Bad");
});

it("goes from a value to colors, and from colors to a value", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { rerender } = render(<ResistorCode onValueChange={change} />);
  await expectReadable();
  const bands = () =>
    [...document.querySelectorAll("[aria-label*=': ']")].map((each) => each.getAttribute("aria-label")!.split(": ")[1]);
  expect(bands()).toEqual(["Yellow", "Violet", "Red", "Gold"]);
  await user.click(screen.getByRole("button", { name: "Multiplier: Red" }));
  await user.click(within(screen.getByRole("group", { name: "Multiplier" })).getByRole("button", { name: /^Gold/ }));
  expect(change).toHaveBeenLastCalledWith(4.7);
  rerender(<ResistorCode readOnly bands={5} tolerance={1} value={0.49} />);
  expect(bands()).toEqual(["Black", "Yellow", "White", "Silver", "Brown"]);
  rerender(<ResistorCode readOnly bands={5} tolerance={1} value={49900} />);
  expect(bands()).toEqual(["Yellow", "White", "White", "Red", "Brown"]);
});

it("takes a number with a prefix, and offers the nearest part", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<EngineeringInput label="R1" unit="Ω" series="E12" max={1_000_000} onValueChange={change} />);
  await expectReadable();
  const field = screen.getByLabelText<HTMLInputElement>("R1");
  await user.type(field, "5k");
  expect(change).toHaveBeenLastCalledWith(5000);
  await user.click(screen.getByRole("button", { name: "4.7 kΩ" }));
  expect(change).toHaveBeenLastCalledWith(4700);
  expect(field.value).toBe("4.7 k");
  await user.clear(field);
  await user.type(field, "9M");
  expect(change).toHaveBeenLastCalledWith(null);
  expect(document.body.textContent).toContain("At most 1 MΩ");
  await user.clear(field);
  await user.type(field, "abc");
  await user.tab();
  expect(field.value).toBe("abc");
  expect(field.getAttribute("aria-invalid")).toBe("true");
});

it("finds the nearest value parts are sold in", () => {
  expect(nearestPart(5000, "E12")).toBe(4700);
  expect(nearestPart(5000, "E24")).toBe(5100);
  expect(nearestPart(96, "E6")).toBe(100);
  expect(nearestPart(2.3e-7, "E12")).toBeCloseTo(2.2e-7, 12);
});

it("gives a breaker of two poles two places, and turns everything off with the main one", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <BreakerPanel
      mainAmps={100}
      onOffChange={change}
      circuits={[
        { id: "a", name: "Stove", amps: 25, load: 9, poles: 2 },
        { id: "b", name: "Lights", amps: 10, load: 2 },
        { id: "c", name: "Office", amps: 16, load: 4 },
      ]}
    />,
  );
  await expectReadable();
  expect(document.body.textContent).toContain("15 of 100 A in use");
  screen.getByRole("switch", { name: "1 and 3, Stove, 25 A, carries 9 A" });
  screen.getByRole("switch", { name: /^4, Office/ });
  await user.click(screen.getByRole("switch", { name: "Main, 100 A" }));
  expect(change).toHaveBeenLastCalledWith(["main"]);
  expect(document.body.textContent).toContain("0 of 100 A in use");
  expect(screen.getAllByText("No power")).toHaveLength(3);
});

it("marks the pins of one kind", async () => {
  const user = userEvent.setup();
  render(
    <Pinout
      pins={[
        { name: "VCC", kind: "power" },
        { name: "GND", kind: "ground" },
      ]}
    />,
  );
  await expectReadable();
  const power = screen.getByRole("button", { name: "Power" });
  await user.click(power);
  expect(power.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: /GND/ }).className).toContain("opacity-30");
});
