import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AccountMenu } from "@/components/ui/account-menu";
import { Popover } from "@/components/ui/popover";

it("closes with a press on its button in Safari, which gives the focus to what is around it", () => {
  for (const [part, name] of [
    [<Popover key="popover" content="More about it" />, "Open"],
    [<AccountMenu key="account" name="Ada Lovelace" />, /ada/i],
  ] as const) {
    const { unmount, container } = render(<main tabIndex={-1}>{part}</main>);
    const button = screen.getAllByRole("button", { name })[0];
    const press = () => {
      fireEvent.pointerDown(button);
      fireEvent.focusIn(container.querySelector("main")!);
      fireEvent.click(button);
    };
    press();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    press();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    unmount();
  }
});

it("closes when the keyboard moves on to something beside it", () => {
  render(
    <main tabIndex={-1}>
      <Popover content="More about it" />
      <input aria-label="Next" />
    </main>,
  );
  const button = screen.getByRole("button", { name: "Open" });
  fireEvent.click(button);
  fireEvent.focusIn(screen.getByLabelText("Next"));
  expect(button.getAttribute("aria-expanded")).toBe("false");
});
