import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { AspectRatioPicker } from "@/components/ui/aspect-ratio-picker";
import { CheckboxGroup } from "@/components/ui/checkbox-group";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { DurationPicker } from "@/components/ui/duration-picker";
import { ExpandableActionBar } from "@/components/ui/expandable-action-bar";
import { OAuthButtons } from "@/components/ui/oauth-buttons";
import { PromptComposer } from "@/components/ui/prompt-composer";
import { RotaryDial } from "@/components/ui/rotary-dial";
import { SizePicker } from "@/components/ui/size-picker";
import { SlashMenu } from "@/components/ui/slash-menu";
import { SwatchPicker } from "@/components/ui/swatch-picker";
import { Textarea } from "@/components/ui/textarea";
import { expectReadable } from "./setup";

const sent = (form: HTMLFormElement) => [...new FormData(form).entries()].map((pair) => pair.join("="));
/** The test keyboard keeps its own copy of what is typed. This tells it what the page wrote. */
const follow = (field: HTMLTextAreaElement) => {
  const words = field.value;
  field.value = words;
  field.setSelectionRange(words.length, words.length);
};

it("checks all of a group, some of it, and no more than the most", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container, rerender } = render(
    <form>
      <CheckboxGroup
        label="Ports"
        hint="For the news"
        name="port"
        all="Every port"
        items={["West", "North", { label: "Old", disabled: true }]}
        defaultValue={["Old"]}
        onValueChange={change}
      />
    </form>,
  );
  await expectReadable();
  const group = screen.getByRole("group", { name: "Ports" });
  expect(document.getElementById(group.getAttribute("aria-describedby")!)?.textContent).toBe("For the news");
  const all = screen.getByRole<HTMLInputElement>("checkbox", { name: "Every port" });
  await user.click(screen.getByRole("checkbox", { name: "North" }));
  expect(change).toHaveBeenLastCalledWith(["North", "Old"]);
  expect(all.indeterminate).toBe(true);
  await user.click(all);
  // The one that is off keeps what it has.
  expect(change).toHaveBeenLastCalledWith(["West", "North", "Old"]);
  expect(all.checked).toBe(true);
  await user.click(all);
  expect(change).toHaveBeenLastCalledWith(["Old"]);
  act(() => container.querySelector("form")!.reset());
  rerender(
    <form>
      <CheckboxGroup label="Extras" error="Too many" max={1} items={["Bike", "Dog"]} />
    </form>,
  );
  await user.click(screen.getByRole("checkbox", { name: "Bike" }));
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Dog" }).disabled).toBe(true);
  expect(screen.queryByRole("checkbox", { name: "All of them" })).toBeNull();
  await expectReadable();
});

it("reads a day and a time, and moves them with the keys", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container } = render(
    <form>
      <DateTimePicker
        label="Leaves"
        name="at"
        defaultValue="2026-06-24T09:20"
        max="2026-06-26T17:00"
        onValueChange={change}
      />
    </form>,
  );
  await expectReadable();
  const field = screen.getByRole<HTMLInputElement>("combobox", { name: "Leaves" });
  expect(field.value).toBe("Jun 24, 2026, 9:20 AM");
  await user.click(field);
  await user.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith("2026-06-24T09:30");
  await user.keyboard("{PageUp}");
  expect(change).toHaveBeenLastCalledWith("2026-06-25T09:30");
  await user.clear(field);
  await user.type(field, "jun 25 2026 2:15 pm{Enter}");
  expect(change).toHaveBeenLastCalledWith("2026-06-25T14:15");
  await user.clear(field);
  await user.type(field, "11{Enter}");
  expect(field.value).toMatch(/^Jun 26, 2026/);
  await user.clear(field);
  await user.type(field, "june 25 2026 at 8{Enter}");
  expect(sent(container.querySelector("form")!)).toEqual(["at=2026-06-25T08:00"]);
  await user.clear(field);
  await user.type(field, "nonsense{Enter}");
  expect(field.getAttribute("aria-invalid")).toBe("true");
  await user.keyboard("{Escape}");
  expect(field.value).toBe("Jun 25, 2026, 8:00 AM");
  await user.click(screen.getByRole("button", { name: "Open the calendar" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: /June 23/ }));
  expect(change).toHaveBeenLastCalledWith("2026-06-23T08:00");
  await expectReadable();
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(field);
  await user.clear(field);
  await user.tab();
  expect(change).toHaveBeenLastCalledWith(null);
});

it("takes a length part by part", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <DurationPicker label="Crossing" defaultValue={5400} max={36000} quick={[1800, 3600]} onValueChange={change} />,
  );
  await expectReadable();
  const [hours, minutes] = screen.getAllByRole<HTMLInputElement>("spinbutton");
  expect([hours.value, minutes.value]).toEqual(["01", "30"]);
  await user.click(minutes);
  await user.keyboard("75{Enter}");
  // What is too much for one part goes on to the next.
  expect(change).toHaveBeenLastCalledWith(8100);
  expect([hours.value, minutes.value]).toEqual(["02", "15"]);
  await user.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith(8160);
  await user.click(hours);
  await user.keyboard("{PageUp}");
  expect(change).toHaveBeenLastCalledWith(36000);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "More" }).disabled).toBe(true);
  await user.click(screen.getByRole("button", { name: "30 minutes" }));
  expect(change).toHaveBeenLastCalledWith(1800);
});

it("picks a color and a size by name, and never one that is sold out", async () => {
  const user = userEvent.setup();
  const color = vi.fn(),
    size = vi.fn();
  const { container } = render(
    <form>
      <SwatchPicker
        label="Hull"
        name="hull"
        items={[
          { name: "Chalk", color: "#eee" },
          { name: "Moss", color: "#676", soldOut: true },
          { name: "Both", value: "two", color: ["#eee", "#111"] },
        ]}
        onValueChange={color}
      />
      <SizePicker
        label="Size"
        name="size"
        guide={<a href="#guide">Guide</a>}
        items={["S", { label: "M", name: "Medium" }, { label: "L", soldOut: true }]}
        onValueChange={size}
      />
    </form>,
  );
  await expectReadable();
  await user.click(screen.getByRole("radio", { name: "Both" }));
  expect(color).toHaveBeenLastCalledWith("two");
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "Moss, sold out" }).disabled).toBe(true);
  await user.click(screen.getByRole("radio", { name: "Medium" }));
  await user.keyboard("{ArrowLeft}");
  expect(size).toHaveBeenLastCalledWith("S");
  expect(sent(container.querySelector("form")!)).toEqual(["hull=two", "size=S"]);
  expect(screen.getByRole("radiogroup", { name: "Size" })).toBeTruthy();
});

it("picks a shape, or makes one", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container } = render(
    <form>
      <AspectRatioPicker custom name="shape" onValueChange={change} />
    </form>,
  );
  await expectReadable();
  await user.click(screen.getByRole("radio", { name: "16:9, wide" }));
  expect(change).toHaveBeenLastCalledWith("16:9");
  await user.click(screen.getByRole("radio", { name: "Custom" }));
  await user.click(screen.getByRole("spinbutton", { name: "Width" }));
  await user.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith("17:9");
  expect(sent(container.querySelector("form")!)).toEqual(["shape=17:9"]);
});

it("turns a dial with the keys, the mouse and the wheel", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<RotaryDial label="Horn" defaultValue={50} step={5} format={(value) => `${value}%`} onValueChange={change} />);
  await expectReadable();
  const dial = screen.getByRole("slider", { name: "Horn" });
  expect(dial.getAttribute("aria-valuetext")).toBe("50%");
  fireEvent.wheel(dial, { deltaY: -60 });
  expect(change).not.toHaveBeenCalled();
  await user.tab();
  await user.keyboard("{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith(55);
  fireEvent.wheel(dial, { deltaY: 60 });
  expect(change).toHaveBeenLastCalledWith(50);
  await user.keyboard("{End}");
  expect(change).toHaveBeenLastCalledWith(100);
  // A quarter to the left from the end. The middle is at 0, 0 here.
  fireEvent.pointerDown(dial, { pointerId: 1, clientX: 40, clientY: 0 });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 0, clientY: -40 });
  fireEvent.pointerUp(window, { pointerId: 1, clientX: 0, clientY: -40 });
  expect(change).toHaveBeenLastCalledWith(65);
});

it("opens at a slash, and does not send a prompt while it is open", async () => {
  const user = userEvent.setup();
  const send = vi.fn(),
    run = vi.fn(),
    said = vi.fn();
  render(
    <SlashMenu
      onCommand={said}
      commands={[
        { label: "Heading", group: "Write", insert: "# " },
        { label: "Picture", group: "Add", words: ["photo"], onSelect: run },
      ]}
    >
      <PromptComposer onSend={send} />
    </SlashMenu>,
  );
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.type(field, "see docs/one");
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.type(field, " /");
  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Heading", "Picture"]);
  expect(document.getElementById(field.getAttribute("aria-activedescendant")!)?.textContent).toBe("Heading");
  await expectReadable();
  await user.keyboard("pho{Enter}");
  expect(send).not.toHaveBeenCalled();
  expect(run).toHaveBeenCalledOnce();
  expect(said.mock.lastCall![0].label).toBe("Picture");
  expect(field.value).toBe("see docs/one ");
  follow(field);
  await user.keyboard("/{Escape}h");
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(field.hasAttribute("aria-activedescendant")).toBe(false);
  await user.keyboard("{Enter}");
  expect(send).toHaveBeenLastCalledWith("see docs/one /h");
});

it("writes in the middle of what is there", async () => {
  const user = userEvent.setup();
  render(
    <SlashMenu commands={[{ label: "Date", insert: "June 24" }]}>
      <Textarea aria-label="Note" defaultValue="On  we sail" />
    </SlashMenu>,
  );
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.click(field);
  field.setSelectionRange(3, 3);
  await user.keyboard("/d");
  await user.click(screen.getByRole("option", { name: "Date" }));
  expect(field.value).toBe("On June 24 we sail");
});

it("waits for one way to sign in, and lets go when it fails", async () => {
  const user = userEvent.setup();
  let fail = () => {};
  const sign = vi.fn(() => new Promise<void>((_, no) => (fail = () => no(new Error("closed")))));
  render(
    <OAuthButtons providers={["google", "passkey", { id: "harbor", name: "Harbor" }]} last="passkey" onSignIn={sign} />,
  );
  await expectReadable();
  expect(screen.getByRole("button", { name: /Continue with a passkey\s?, last used/ })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Continue with Harbor" }));
  expect(sign).toHaveBeenCalledWith("harbor");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Continue with Google" }).disabled).toBe(true);
  await act(async () => fail());
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Continue with Google" }).disabled).toBe(false);
});

it("opens one action at a time", async () => {
  const user = userEvent.setup();
  const copy = vi.fn();
  render(
    <ExpandableActionBar
      label="Picture"
      items={[{ label: "Edit" }, { label: "Copy", onPress: copy }, { label: "Site", href: "#site" }]}
    />,
  );
  await expectReadable();
  const width = (name: string) =>
    (screen.getByRole(name === "Site" ? "link" : "button", { name }).lastElementChild as HTMLElement).style.width;
  expect([width("Edit"), width("Copy")]).toEqual(["auto", "0px"]);
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect([width("Edit"), width("Copy")]).toEqual(["0px", "auto"]);
  await user.keyboard("{Enter}");
  expect(copy).toHaveBeenCalledOnce();
  await user.hover(screen.getByRole("link", { name: "Site" }));
  expect(width("Site")).toBe("auto");
});
