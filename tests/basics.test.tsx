import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion } from "@/components/ui/accordion";
import { Avatar, AvatarGroup, initials } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { closeToast, toast, Toaster } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";
import { expectReadable } from "./setup";
import { basicsSuite } from "./suites/basics";

basicsSuite("Free", { Dialog, Input, Progress, Tabs, Toaster, toast, closeToast });

describe("Textarea", () => {
  it("counts, and is read out", async () => {
    const user = userEvent.setup();
    render(<Textarea label="About" maxLength={5} count />);
    await user.type(screen.getByRole("textbox", { name: "About" }), "seven letters");
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("seven");
    await expectReadable();
  });
});

describe("Checkbox and Switch", () => {
  it("work with the space bar, a press on the words, and a form", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <form>
        <Checkbox label="Terms" name="terms" onCheckedChange={change} hint="Read them" />
        <Switch label="Sounds" name="sounds" defaultChecked />
      </form>,
    );
    const form = container.querySelector("form")!;
    const send = () => [...new FormData(form).keys()];
    expect(send()).toEqual(["sounds"]);
    await user.tab();
    await user.keyboard(" ");
    expect(change).toHaveBeenLastCalledWith(true);
    await user.click(screen.getByText("Sounds"));
    expect(send()).toEqual(["terms"]);
    expect((screen.getByRole("switch", { name: "Sounds" }) as HTMLInputElement).checked).toBe(false);
    await expectReadable();
    act(() => form.reset());
    await waitFor(() => expect(send()).toEqual(["sounds"]));
  });

  it("shows some, and holds still while busy", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <>
        <Checkbox label="All" checked="mixed" />
        <Switch label="Share" busy onCheckedChange={change} />
      </>,
    );
    expect((screen.getByRole("checkbox", { name: "All" }) as HTMLInputElement).indeterminate).toBe(true);
    await user.click(screen.getByRole("switch", { name: "Share" }));
    expect(change).not.toHaveBeenCalled();
  });
});

describe("Radio Group", () => {
  it("picks one, and sends it", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <form>
        <RadioGroup
          label="Seat"
          name="seat"
          items={["Window", { label: "Roof", disabled: true }, "Aisle"]}
          onValueChange={change}
        />
      </form>,
    );
    await user.click(screen.getByRole("radio", { name: "Aisle" }));
    expect(change).toHaveBeenCalledExactlyOnceWith("Aisle");
    await user.click(screen.getByText("Roof"));
    expect(new FormData(container.querySelector("form")!).get("seat")).toBe("Aisle");
    expect(screen.getByRole("radiogroup", { name: "Seat" })).toBeTruthy();
    await expectReadable();
  });
});

describe("Accordion", () => {
  const items = [
    { title: "When", content: "At three" },
    { title: "Where", content: "By the green door" },
  ];

  it("opens one at a time, or several", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(<Accordion items={items} onValueChange={change} />);
    const row = (name: string) => screen.getByRole("button", { name });
    await user.click(row("When"));
    await expectReadable();
    await user.click(row("Where"));
    expect(change).toHaveBeenLastCalledWith(["Where"]);
    expect(row("When").getAttribute("aria-expanded")).toBe("false");
    rerender(<Accordion items={items} mode="multiple" onValueChange={change} />);
    await user.click(row("When"));
    expect(change.mock.lastCall?.[0]).toHaveLength(2);
  });

  it("moves between its rows with the arrows", async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Where" }));
  });
});

describe("Tooltip", () => {
  it("comes for the keyboard, describes, and goes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip text="Counts each run once">
        <button>Runs</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Runs" });
    await user.tab();
    await waitFor(() => expect(screen.getByRole("tooltip").style.display).toBe("flex"));
    expect(document.getElementById(button.getAttribute("aria-describedby")!)?.textContent).toContain(
      "Counts each run once",
    );
    await expectReadable();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")?.style.display ?? "none").toBe("none"));
  });
});

describe("Avatar and Badge", () => {
  it("makes initials from any name", () => {
    expect(initials("Noor Haddad")).toBe("NH");
    expect(initials("  élodie ")).toBe("É");
    expect(initials("Ana de la Cruz")).toBe("AC");
    expect(initials("")).toBe("");
  });

  it("says who it is, and how many more", async () => {
    render(
      <AvatarGroup label="Crew" max={3}>
        {["A B", "C D", "E F", "G H"].map((name) => (
          <Avatar key={name} name={name} status="online" />
        ))}
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "A B, online" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "2 more" })).toBeTruthy();
    await expectReadable();
  });

  it("can be taken off", async () => {
    const user = userEvent.setup();
    const remove = vi.fn();
    render(
      <Badge onRemove={remove} removeLabel="Remove Harbor">
        Harbor
      </Badge>,
    );
    await user.click(screen.getByRole("button", { name: "Remove Harbor" }));
    expect(remove).toHaveBeenCalledOnce();
    await expectReadable();
  });
});

describe("The sharper look", () => {
  it("puts a note across from the buttons of a dialog", () => {
    render(
      <Dialog defaultOpen title="Share" note="4 people can see it" actions={<button type="button">Send</button>} />,
    );
    expect(screen.getByRole("dialog", { name: "Share" }).textContent).toContain("4 people can see it");
  });
});
