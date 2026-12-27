import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChoiceTiles } from "@/components/ui/choice-tiles";
import { ColorPicker } from "@/components/ui/color-picker";
import { FilterChips } from "@/components/ui/filter-chips";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { OneTimeCode } from "@/components/ui/one-time-code";
import { readColor } from "@/components/ui/parts/color-parts";
import { PasswordStrength } from "@/components/ui/password-strength";
import { SecretField } from "@/components/ui/secret-field";
import { SignaturePad } from "@/components/ui/signature-pad";
import { TagInput } from "@/components/ui/tag-input";
import { TransferList } from "@/components/ui/transfer-list";
import { WheelPicker } from "@/components/ui/wheel-picker";
import { Button } from "@/components/ui/button";
import { expectReadable } from "./setup";

const touch = (user: ReturnType<typeof userEvent.setup>, target: Element) =>
  user.pointer([
    { keys: "[TouchA>]", target },
    { keys: "[/TouchA]", target },
  ]);

describe("One-Time Code", () => {
  it("takes digits only, reads a paste with spaces, and says when it is full", async () => {
    const user = userEvent.setup();
    const done = vi.fn();
    render(<OneTimeCode label="Code" length={6} onComplete={done} hint="From the message" />);
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Code" });
    expect(field.autocomplete).toBe("one-time-code");
    expect(field.inputMode).toBe("numeric");
    await touch(user, field);
    await user.keyboard("1a2");
    expect(field.value).toBe("12");
    await user.keyboard("{Backspace}{Backspace}");
    await user.paste("482 193\n");
    expect(field.value).toBe("482193");
    expect(done).toHaveBeenCalledExactlyOnceWith("482193");
    await expectReadable();
  });
  it("takes letters when it should, and reads out what is wrong", async () => {
    const user = userEvent.setup();
    render(<OneTimeCode label="Code" kind="text" length={4} error="That is not it." />);
    await user.tab();
    await user.keyboard("a-b2");
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Code" });
    expect(field.value).toBe("ab2");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(field.getAttribute("aria-describedby")!)?.textContent).toBe("That is not it.");
  });
});

describe("Tag Input", () => {
  it("adds with Enter and a comma, and Backspace takes the last", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<TagInput label="Stops" max={3} onValueChange={change} />);
    await user.click(screen.getByRole("textbox", { name: "Stops" }));
    await user.keyboard("Pier{Enter}Bay,");
    expect(change).toHaveBeenLastCalledWith(["Pier", "Bay"]);
    await user.keyboard("pier{Enter}");
    expect(screen.getByText("pier is there already.")).toBeTruthy();
    await user.clear(screen.getByRole("textbox"));
    await user.keyboard("{Backspace}");
    expect(change).toHaveBeenLastCalledWith(["Pier"]);
    expect(screen.getByRole("status").textContent).toBe("Bay removed");
    await user.paste("One, Two, Three");
    expect(change).toHaveBeenLastCalledWith(["Pier", "One", "Two"]);
    await touch(user, screen.getByRole("button", { name: "Remove Pier" }));
    expect(change).toHaveBeenLastCalledWith(["One", "Two"]);
    await expectReadable();
  });
});

describe("Form", () => {
  const send = vi.fn();
  const fields = (errors: Record<string, string | undefined>) => (
    <>
      <Input label="Name" name="name" required error={errors.name} />
      <Input label="Email" name="email" type="email" error={errors.email} />
      <Button type="submit">Save</Button>
    </>
  );
  it("lists what is wrong, goes to the first, and sends once it is right", async () => {
    const user = userEvent.setup();
    render(
      <Form aria-label="You" onSend={send} check={(data) => (data.get("email") ? {} : { email: "We need one." })}>
        {fields}
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("2 things to fix");
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
    await expectReadable();
    await touch(user, screen.getByRole("button", { name: "Email: We need one." }));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Email" }));
    await user.keyboard("noor");
    expect(screen.getByRole("button", { name: "Email: This is not an email address." })).toBeTruthy();
    await user.keyboard("@example.com");
    expect(screen.queryByRole("button", { name: /^Email/ })).toBeNull();
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Noor{Enter}");
    expect(send).toHaveBeenCalledOnce();
    expect(Object.fromEntries(send.mock.calls[0][0])).toEqual({ name: "Noor", email: "noor@example.com" });
  });
});

describe("Color Picker", () => {
  it("reads codes", () =>
    expect(["abc", "#1F6F5C", "zzz", "11223344"].map(readColor)).toEqual(["#aabbcc", "#1f6f5c", null, "#11223344"]));
  it("picks a named color, or one that is typed, and says which", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <ColorPicker
        label="Hull"
        swatches={[
          { name: "Sand", value: "#d9c7a0" },
          { name: "Sea", value: "#1f6f5c" },
        ]}
        onValueChange={change}
      />,
    );
    await user.click(screen.getByRole("radio", { name: "Sand" }));
    expect(screen.getByRole("status").textContent).toBe("Sand");
    await user.keyboard("{ArrowRight}");
    expect(change).toHaveBeenLastCalledWith("#1f6f5c");
    await touch(user, screen.getByRole("radio", { name: "Sand" }));
    expect(change).toHaveBeenLastCalledWith("#d9c7a0");
    const field = screen.getByRole("textbox", { name: "Color code" });
    await user.clear(field);
    await user.type(field, "22g");
    expect(screen.getByText("Use a code such as 1f6f5c.")).toBeTruthy();
    await user.type(field, "{Backspace}2");
    expect(change).toHaveBeenLastCalledWith("#222222");
    expect(screen.getByRole("status").textContent).toBe("#222222");
    await expectReadable();
  });
});

describe("Signature Pad", () => {
  it("draws with a pointer, takes back a line, and takes a typed name", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<SignaturePad onValueChange={change} />);
    const area = screen.getByRole("img", { name: "Signature, empty" });
    fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(area, { pointerId: 1, clientX: 60, clientY: 40 });
    fireEvent.pointerUp(area, { pointerId: 1, clientX: 60, clientY: 40 });
    expect(change.mock.lastCall![0].path).toMatch(/^M/);
    expect(screen.getByRole("img", { name: "Signature, drawn" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(change).toHaveBeenLastCalledWith(null);
    await touch(user, screen.getByRole("button", { name: "Type it instead" }));
    await user.type(screen.getByRole("textbox", { name: "Your full name" }), "Noor Haddad");
    expect(change).toHaveBeenLastCalledWith({ name: "Noor Haddad" });
    await expectReadable();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(change).toHaveBeenLastCalledWith(null);
  });
});

describe("Wheel Picker", () => {
  it("goes with the arrow keys, Home, End and letters, and with a press", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <WheelPicker
        label="Month"
        items={["January", "February", { label: "March", disabled: true }, "April", "May"]}
        defaultValue="January"
        onValueChange={change}
      />,
    );
    const list = screen.getByRole("listbox", { name: "Month" });
    await user.tab();
    expect(document.activeElement).toBe(list);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(change).toHaveBeenLastCalledWith("April");
    expect(within(list).getByRole("option", { selected: true }).textContent).toBe("April");
    await user.keyboard("{End}");
    expect(change).toHaveBeenLastCalledWith("May");
    await user.keyboard("f");
    expect(change).toHaveBeenLastCalledWith("February");
    await touch(user, screen.getByRole("option", { name: "January" }));
    await user.click(screen.getByRole("option", { name: "April" }));
    expect(change).toHaveBeenLastCalledWith("April");
    await expectReadable();
  });
});

describe("Password Strength", () => {
  it("follows a field and says it in words", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Input id="secret" type="password" label="Password" />
        <PasswordStrength of="secret" />
      </>,
    );
    expect(screen.getByRole("status").textContent).toBe("Nothing yet");
    await user.type(screen.getByLabelText("Password"), "harbor");
    expect(screen.getByRole("status").textContent).toBe("Very weak");
    await user.type(screen.getByLabelText("Password"), " Lights 42");
    expect(screen.getByRole("status").textContent).toBe("Strong");
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("Strong");
    await expectReadable();
  });
});

describe("Secret Field", () => {
  it("keeps it off the page until it is shown, and copies it", async () => {
    const user = userEvent.setup();
    const { container } = render(<SecretField label="Key" value="harbor-key-9f3a" />);
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Key" });
    expect(container.innerHTML).not.toContain("harbor-key");
    expect(field.value.endsWith("9f3a")).toBe(true);
    const eye = screen.getByRole("button", { name: "Show it" });
    await user.click(eye);
    expect(field.value).toBe("harbor-key-9f3a");
    await touch(user, eye);
    expect(field.value).not.toContain("harbor");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(await navigator.clipboard.readText()).toBe("harbor-key-9f3a");
    await expectReadable();
  });
});

describe("Filter Chips", () => {
  it("picks several or one, with one stop for Tab", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(
      <FilterChips items={["Bay", "Coast", "River"]} onValueChange={change} clearLabel="Clear" />,
    );
    await user.tab();
    await user.keyboard(" {ArrowRight}{Enter}");
    expect(change).toHaveBeenLastCalledWith(["Bay", "Coast"]);
    expect(screen.getByRole("button", { name: "Bay" }).getAttribute("aria-pressed")).toBe("true");
    await expectReadable();
    await touch(user, screen.getByRole("button", { name: "Clear" }));
    expect(change).toHaveBeenLastCalledWith([]);
    rerender(<FilterChips key="one" mode="single" items={["Bay", "Coast"]} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: "Coast" }));
    await user.click(screen.getByRole("button", { name: "Bay" }));
    expect(change).toHaveBeenLastCalledWith("Bay");
  });
});

describe("Choice Tiles", () => {
  const items = [
    { title: "Bay", hint: "Every 20 minutes" },
    { title: "Coast", detail: "$14" },
    { title: "River", disabled: true },
  ];
  it("is a radio group, or check boxes", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(<ChoiceTiles label="Line" items={items} onValueChange={change} />);
    await user.click(screen.getByRole("radio", { name: "Bay" }));
    await user.keyboard("{ArrowDown}");
    expect(change).toHaveBeenLastCalledWith("Coast");
    expect(screen.getByRole("radiogroup", { name: "Line" })).toBeTruthy();
    await expectReadable();
    const several = vi.fn();
    rerender(<ChoiceTiles key="many" mode="multiple" label="Lines" items={items} onValueChange={several} />);
    await touch(user, screen.getByRole("checkbox", { name: "Bay" }));
    await user.click(screen.getByRole("checkbox", { name: "Coast" }));
    expect(several).toHaveBeenLastCalledWith(["Bay", "Coast"]);
    await expectReadable();
  });
});

describe("Transfer List", () => {
  it("moves with the buttons, and with the keyboard alone", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <TransferList
        label="Stops"
        items={["Pier", "Bay", "Mill", "Quay"]}
        defaultValue={["Quay"]}
        onValueChange={change}
      />,
    );
    await user.click(screen.getByRole("option", { name: "Pier" }));
    await touch(user, screen.getByRole("option", { name: "Mill" }));
    await user.click(screen.getByRole("button", { name: "Move to Chosen" }));
    expect(change).toHaveBeenLastCalledWith(["Quay", "Pier", "Mill"]);
    expect(screen.getByRole("status").textContent).toBe("2 moved to Chosen");
    screen.getByRole("option", { name: "Quay" }).focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(change).toHaveBeenLastCalledWith(["Quay", "Mill"]);
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Mill"));
    await user.keyboard("{Control>}a{/Control}");
    expect(
      within(screen.getByRole("listbox", { name: "Chosen" })).getAllByRole("option", { selected: true }),
    ).toHaveLength(2);
    await expectReadable();
  });
});
