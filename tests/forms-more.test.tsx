import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { AvatarUpload } from "@/components/ui/avatar-upload";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Dropdown } from "@/components/ui/dropdown";
import { Fieldset } from "@/components/ui/fieldset";
import { Input } from "@/components/ui/input";
import { InputGroup } from "@/components/ui/input-group";
import { ListInput } from "@/components/ui/list-input";
import { MentionInput } from "@/components/ui/mention-input";
import { PowerSearch } from "@/components/ui/power-search";
import { PromoCodeInput } from "@/components/ui/promo-code-input";
import { RulerSlider } from "@/components/ui/ruler-slider";
import { ScrubInput } from "@/components/ui/scrub-input";
import { expectReadable } from "./setup";

beforeEach(() => {
  URL.createObjectURL = () => "blob:one";
  URL.revokeObjectURL = () => {};
});
const drag = (element: Element, x: number, y = 0, more = {}) => {
  fireEvent.pointerDown(element, { pointerId: 1, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: x, clientY: y, ...more });
  fireEvent.pointerUp(window, { pointerId: 1, clientX: x, clientY: y });
};

it("joins a field with words, a choice and a button", async () => {
  const user = userEvent.setup();
  const change = vi.fn(),
    send = vi.fn();
  const { rerender } = render(
    <InputGroup
      label="Page"
      hint="Lowercase"
      start={[
        "https://",
        <Dropdown key="kind" size="small" variant="quiet" label="Kind" items={["www", "app"]} defaultValue="www" />,
      ]}
      end={<Button onClick={send}>Check</Button>}
      onValueChange={change}
    />,
  );
  await expectReadable();
  const field = screen.getByRole("textbox", { name: "Page" });
  await user.type(field, "bay");
  expect(change).toHaveBeenLastCalledWith("bay");
  expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe("Lowercase");
  await user.tab();
  expect(document.activeElement?.textContent).toBe("Check");
  await user.keyboard("{Enter}");
  expect(send).toHaveBeenCalledOnce();
  rerender(<InputGroup label="Page" error="Taken" disabled />);
  expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole<HTMLInputElement>("textbox").disabled).toBe(true);
});

it("names fields together, and turns them off together", async () => {
  render(
    <Fieldset legend="Address" description="For the tickets" error="Both are needed" disabled>
      <Input label="Street" />
    </Fieldset>,
  );
  const group = screen.getByRole("group", { name: "Address" });
  expect(
    group
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent),
  ).toEqual(["For the tickets", "Both are needed"]);
  expect(screen.getByRole("textbox").matches(":disabled")).toBe(true);
  await expectReadable();
});

it("keeps an amount tidy while it is typed", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <form aria-label="Pay">
      <CurrencyInput label="Budget" name="budget" onValueChange={change} />
    </form>,
  );
  await expectReadable();
  const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Budget" });
  await user.type(field, "1234567.891abc");
  expect(field.value).toBe("1,234,567.89");
  expect(change).toHaveBeenLastCalledWith(1234567.89);
  expect(new FormData(screen.getByRole<HTMLFormElement>("form")).get("budget")).toBe("1234567.89");
  // The cursor stays behind the digit it was behind.
  await user.type(field, "9", { initialSelectionStart: 1, initialSelectionEnd: 1 });
  expect(field.value).toBe("19,234,567.89");
  expect(field.selectionStart).toBe(2);
  await user.clear(field);
  expect(change).toHaveBeenLastCalledWith(null);
  await user.type(field, "5");
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(change).toHaveBeenLastCalledWith(7);
  await user.tab();
  expect(field.value).toBe("7.00");
});

it("writes money the way a country does", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <>
      <CurrencyInput label="Preis" currency="EUR" locale="de-DE" defaultValue={1249.5} onValueChange={change} />
      <CurrencyInput label="Yen" currency="JPY" show="code" negative />
    </>,
  );
  const [preis, yen] = screen.getAllByRole<HTMLInputElement>("textbox");
  expect(preis.value).toBe("1.249,50");
  // The point on the number keys is the decimal mark there.
  await user.clear(preis);
  await user.type(preis, "3.5");
  expect(preis.value).toBe("3,5");
  expect(change).toHaveBeenLastCalledWith(3.5);
  await user.type(yen, "-1200.5");
  expect(yen.value).toBe("-12,005");
  expect(screen.getAllByText("JPY").length).toBeGreaterThan(0);
});

it("changes a number by dragging, typing and arrow keys", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<ScrubInput label="Width" handle="W" defaultValue={10} min={0} max={50} onValueChange={change} />);
  await expectReadable();
  const field = screen.getByRole<HTMLInputElement>("spinbutton", { name: "Width" });
  drag(screen.getByText("W"), 40);
  expect(change).toHaveBeenLastCalledWith(20);
  drag(screen.getByText("W"), 4000);
  expect(change).toHaveBeenLastCalledWith(50);
  await user.clear(field);
  await user.type(field, "7.5{Enter}");
  expect(change).toHaveBeenLastCalledWith(7.5);
  await user.keyboard("{ArrowUp}{PageUp}");
  expect(change).toHaveBeenLastCalledWith(18.5);
  await user.clear(field);
  await user.type(field, "nothing");
  await user.tab();
  expect(field.value).toBe("18.5");
});

const people = [
  { label: "Noor Haddad", value: "noor" },
  { label: "Sam Okafor", value: "sam" },
  { label: "Ines Duarte", value: "ines" },
];

it("mentions someone with the keyboard, and takes them away whole", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<MentionInput label="Note" items={people} onValueChange={change} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Note" });
  await user.type(field, "Ask @");
  expect(within(screen.getByRole("listbox", { name: "People" })).getAllByRole("option")).toHaveLength(3);
  await expectReadable();
  // Any part of a name finds it.
  await user.type(field, "oka");
  expect(screen.getAllByRole("option").map((each) => each.textContent)).toEqual(["Sam Okafor"]);
  expect(field.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option").id);
  await user.keyboard("{Enter}");
  expect(field.value).toBe("Ask @Sam Okafor ");
  expect(change).toHaveBeenLastCalledWith("Ask @Sam Okafor ", [{ sign: "@", label: "Sam Okafor", value: "sam" }]);
  expect(screen.queryByRole("listbox")).toBeNull();
  fireEvent.change(field, { target: { value: "Ask @Sam Okafor" } });
  fireEvent.keyDown(field, { key: "Backspace" });
  expect(field.value).toBe("Ask ");
  expect(change).toHaveBeenLastCalledWith("Ask ", []);
});

it("picks a mention with the mouse, closes with Escape, and leaves an address alone", async () => {
  const user = userEvent.setup();
  render(<MentionInput label="Note" items={people} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await user.type(field, "noor@");
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.type(field, " @");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("listbox")).toBeNull();
  await user.type(field, "zz");
  expect(screen.getByText("Nobody fits that")).toBeTruthy();
  await user.keyboard("{Backspace}{Backspace}");
  await user.click(screen.getByRole("option", { name: "Ines Duarte" }));
  expect(field.value).toBe("noor@ @Ines Duarte ");
});

const facets = [
  { key: "status", label: "Status", options: ["open", "delayed"] },
  { key: "pier", options: ["north", "old harbor"] },
  { key: "captain", label: "Captain" },
];

it("turns words into filters", async () => {
  const user = userEvent.setup();
  const change = vi.fn(),
    search = vi.fn();
  render(<PowerSearch label="Trips" facets={facets} onValueChange={change} onSearch={search} />);
  const field = screen.getByRole<HTMLInputElement>("combobox", { name: "Trips" });
  await user.type(field, "status:open fog captain:noor ");
  expect(field.value).toBe("fog ");
  expect(change).toHaveBeenLastCalledWith({
    tokens: [
      { key: "status", value: "open" },
      { key: "captain", value: "noor" },
    ],
    text: "fog ",
  });
  await expectReadable();
  // Suggestions first name a filter, then what it can be.
  await user.type(field, "pi");
  await user.keyboard("{ArrowDown}{Enter}");
  expect(field.value).toBe("fog pier:");
  await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(change).toHaveBeenLastCalledWith({
    tokens: [
      { key: "status", value: "open" },
      { key: "captain", value: "noor" },
      { key: "pier", value: "old harbor" },
    ],
    text: "fog ",
  });
  await user.keyboard("{Enter}");
  expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ text: "fog" }));
  // What is no value of a filter stays words.
  await user.type(field, "status:never ");
  expect(field.value).toBe("fog status:never ");
});

it("goes through the filters, changes one and removes one", async () => {
  const user = userEvent.setup();
  render(
    <PowerSearch
      label="Trips"
      facets={facets}
      defaultValue={{
        tokens: [
          { key: "status", value: "open" },
          { key: "pier", value: "old harbor" },
        ],
        text: "",
      }}
    />,
  );
  const field = screen.getByRole<HTMLInputElement>("combobox");
  await user.click(field);
  await user.keyboard("{Escape}{ArrowLeft}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Change pier, old harbor");
  await user.keyboard("{Enter}");
  expect(field.value).toBe('pier:"old harbor"');
  expect(document.activeElement).toBe(field);
  await user.clear(field);
  await user.keyboard("{Backspace}");
  expect(screen.queryByRole("button", { name: /^Change/ })).toBeNull();
});

it("builds a filter by choosing", async () => {
  const user = userEvent.setup();
  render(<PowerSearch label="Trips" facets={facets} />);
  await user.click(screen.getByRole("button", { name: "Add a filter" }));
  const panel = within(screen.getByRole("dialog"));
  await user.click(panel.getByRole("button", { name: "Status" }));
  expect(document.activeElement?.textContent).toBe("open");
  await user.keyboard("{ArrowUp}{Enter}");
  await user.click(panel.getByRole("button", { name: "Captain" }));
  await expectReadable();
  await user.keyboard("Noor{Enter}");
  expect(screen.getByRole("button", { name: "Change captain, Noor" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Add a filter" }));
  await user.click(panel.getByRole("button", { name: "Status" }));
  await user.click(panel.getByRole("button", { name: "delayed" }));
  expect(screen.getByRole("button", { name: "Change status, delayed" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Clear everything" }));
  expect(screen.queryByRole("button", { name: /^Change/ })).toBeNull();
});

it("adds, checks, moves and removes lines", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ListInput
      label="Stops"
      defaultValue={["North", "Market"]}
      max={3}
      check={(line) => (line.length > 6 ? "Too long" : undefined)}
      onValueChange={change}
    />,
  );
  await expectReadable();
  await user.click(screen.getByRole("textbox", { name: "Row 1" }));
  await user.keyboard("{Enter}Lighthouse");
  expect(change).toHaveBeenLastCalledWith(["North", "Lighthouse", "Market"]);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Add another" }).disabled).toBe(true);
  expect(screen.queryByText("Too long")).toBeNull();
  await user.click(screen.getByRole("textbox", { name: "Row 1" }));
  expect(screen.getByText("Too long")).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Row 2" }).getAttribute("aria-invalid")).toBe("true");
  screen.getByRole("button", { name: "Move row 2" }).focus();
  await user.keyboard("{ArrowDown}");
  expect(change).toHaveBeenLastCalledWith(["North", "Market", "Lighthouse"]);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Move row 3");
  await user.click(screen.getByRole("button", { name: "Remove row 3" }));
  await user.clear(screen.getByRole("textbox", { name: "Row 2" }));
  await user.keyboard("{Backspace}");
  expect(change).toHaveBeenLastCalledWith(["North"]);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Row 1");
});

it("runs a scale past a mark", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <RulerSlider
      label="Weight"
      min={30}
      max={150}
      step={0.5}
      defaultValue={68.5}
      spacing={10}
      format={(kg) => `${kg} kg`}
      onValueChange={change}
    />,
  );
  await expectReadable();
  const slider = screen.getByRole("slider", { name: "Weight" });
  expect(slider.getAttribute("aria-valuetext")).toBe("68.5 kg");
  await user.tab();
  await user.keyboard("{ArrowRight}{PageUp}");
  expect(change).toHaveBeenLastCalledWith(74);
  await user.keyboard("{Home}{ArrowLeft}");
  expect(change).toHaveBeenLastCalledWith(30);
  // The scale goes with the hand.
  drag(slider.parentElement!, -40);
  expect(change).toHaveBeenLastCalledWith(32);
  drag(slider.parentElement!, 4000);
  expect(change).toHaveBeenLastCalledWith(30);
});

const picture = (name = "me.png", type = "image/png", bytes = 10) => new File([new Uint8Array(bytes)], name, { type });

it("changes and removes a picture", async () => {
  const user = userEvent.setup({ applyAccept: false });
  const change = vi.fn();
  render(<AvatarUpload label="Picture" name="Noor Haddad" maxBytes={1000} onValueChange={change} />);
  await expectReadable();
  const files = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  await user.upload(files, picture("notes.txt", "text/plain"));
  expect(screen.getByRole("status").textContent).toBe("That is not a picture.");
  await user.upload(files, picture("big.png", "image/png", 2000));
  expect(screen.getByRole("status").textContent).toContain("too large");
  expect(change).not.toHaveBeenCalled();
  await user.upload(files, picture());
  expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ name: "me.png" }));
  expect(screen.getByRole("status").textContent).toBe("Saved");
  await user.click(screen.getByRole("button", { name: "Remove" }));
  expect(change).toHaveBeenLastCalledWith(null);
  expect(screen.getByRole("button", { name: "Upload" })).toBeTruthy();
});

it("goes back when a picture could not be saved", async () => {
  const user = userEvent.setup();
  render(<AvatarUpload label="Picture" onValueChange={() => Promise.reject(new Error("No"))} />);
  await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, picture());
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Upload" })).toBeTruthy();
});

it("tries a code, says what is wrong, and takes one away", async () => {
  const user = userEvent.setup();
  const gone = vi.fn();
  render(
    <PromoCodeInput
      onRemove={gone}
      onApply={async (code) => {
        if (code !== "SUMMER") throw new Error("This one ended.");
        return "$5 off";
      }}
    />,
  );
  await expectReadable();
  const field = screen.getByRole("textbox", { name: "Promo code" });
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Apply" }).disabled).toBe(true);
  await user.type(field, "MAY{Enter}");
  expect(await screen.findByText("This one ended.")).toBeTruthy();
  await user.clear(field);
  await user.type(field, "SUMMER");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.getByRole("group", { name: "Promo code" }).textContent).toContain("$5 off");
  await expectReadable();
  await act(async () => void (await new Promise((done) => requestAnimationFrame(done))));
  await user.click(screen.getByRole("button", { name: "Remove the code" }));
  expect(gone).toHaveBeenLastCalledWith("SUMMER");
  expect(screen.getByRole("textbox")).toBeTruthy();
});
