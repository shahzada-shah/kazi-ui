import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { DescriptionList } from "@/components/ui/typography";
import { expectReadable } from "./setup";

it("lines up keys and values, and copies or leads somewhere", async () => {
  const user = userEvent.setup();
  render(
    <DescriptionList
      variant="grid"
      items={[
        { term: "Ticket", detail: "KZ-20", copy: true },
        { term: "Boat", detail: "Heron", href: "#heron" },
        { term: "Key", detail: "pk…aa", copy: "pk_full_aa" },
        { term: "Paid", detail: 48 },
      ]}
    />,
  );
  await expectReadable();
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Ticket", "Boat", "Key", "Paid"]);
  expect(screen.getByRole("link", { name: "Heron" }).getAttribute("href")).toBe("#heron");
  expect(screen.getAllByRole("button")).toHaveLength(2);
  await user.click(screen.getByRole("button", { name: "Copy Key" }));
  expect(await navigator.clipboard.readText()).toBe("pk_full_aa");
  await user.click(screen.getByRole("button", { name: "Copy Ticket" }));
  expect(await navigator.clipboard.readText()).toBe("KZ-20");
});

it("stays as it was in the other two", () => {
  const { container } = render(<DescriptionList items={[{ term: "Leaves", detail: "At nine", copy: true }]} />);
  expect(within(container).queryByRole("button")).toBeNull();
});
