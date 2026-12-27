import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "@/components/ui/alert";
import { Banner } from "@/components/ui/banner";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { Clipboard } from "@/components/ui/clipboard";
import * as icons from "@/components/ui/icons/icon-set";
import { Kbd } from "@/components/ui/kbd";
import { ListGroup } from "@/components/ui/list-group";
import { Pagination } from "@/components/ui/pagination";
import { pageList } from "@/components/ui/parts/page-list";
import * as signs from "@/components/ui/parts/signs";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Blockquote,
  DescriptionList,
  Figure,
  Heading,
  Hr,
  List,
  Paragraph,
  Text,
  TextLink,
  Typography,
} from "@/components/ui/typography";
import { expectReadable } from "./setup";

it("draws the same icons in components as in the set", () => {
  for (const [name, Sign] of Object.entries(signs)) {
    const { solid, line, dots } = icons[name as keyof typeof icons].art;
    expect([Sign.art.solid, Sign.art.line, Sign.art.dots || undefined], name).toEqual([solid, line, dots || undefined]);
  }
});

describe("Alert", () => {
  it("is read out at once only when it is bad news, and can be put away", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(
      <>
        <Alert title="Exports are ready" />
        <Alert tone="danger" title="Payment failed" onClose={close}>
          Try another card.
        </Alert>
      </>,
    );
    expect(screen.getByRole("status").textContent).toContain("Exports are ready");
    expect(screen.getByRole("alert").textContent).toContain("Try another card.");
    await expectReadable();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(close).toHaveBeenCalledOnce();
  });
});

describe("Banner", () => {
  it("goes when it is put away, unless it is locked", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(<Banner onOpenChange={change}>Version 4.2 is here</Banner>);
    await expectReadable();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(change).toHaveBeenCalledExactlyOnceWith(false);
    await waitFor(() => expect(screen.queryByText("Version 4.2 is here")).toBeNull());
    rerender(
      <Banner open locked>
        We are closed
      </Banner>,
    );
    expect(screen.getByRole("region", { name: "Announcement" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("stays when the app keeps it open", async () => {
    const user = userEvent.setup();
    render(<Banner open>Still here</Banner>);
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.getByRole("region").hasAttribute("inert")).toBe(false);
  });
});

describe("Skeleton and Spinner", () => {
  it("say one thing, and give way to what they stand for", async () => {
    const { rerender } = render(<Skeleton shape="table" label="Loading files" />);
    expect(screen.getByRole("status").textContent).toBe("Loading files");
    await expectReadable();
    rerender(
      <Skeleton shape="table" loading={false}>
        Three files
      </Skeleton>,
    );
    expect(screen.getByText("Three files")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("has words, or a name", async () => {
    render(
      <>
        <Spinner label="Loading the map" />
        <Spinner>Looking for boats</Spinner>
      </>,
    );
    expect(screen.getAllByRole("status").map((each) => each.textContent)).toEqual([
      "Loading the map",
      "Looking for boats",
    ]);
    await expectReadable();
  });
});

describe("Kbd", () => {
  it("splits keys, and has words for a screen reader", () => {
    const { container } = render(
      <>
        <Kbd keys="⌘K" label="Command K" />
        <Kbd keys="Ctrl Shift P" />
      </>,
    );
    const [first, second] = container.querySelectorAll("kbd");
    expect([...first.children].map((key) => key.textContent)).toEqual(["⌘", "K"]);
    expect(second.children).toHaveLength(3);
    expect(first.closest("[aria-hidden]")).toBeTruthy();
    expect(screen.getByText("Command K")).toBeTruthy();
  });
});

describe("Breadcrumb", () => {
  const items = ["Home", "Projects", "Harbor", "Releases", "Winter"].map((label) => ({ label, href: `#${label}` }));

  it("marks this page, and folds the middle into a menu", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={[...items, { label: "Notes" }]} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByText("Notes").closest("[aria-current=page]")).toBeTruthy();
    const more = screen.getByRole("button", { name: "Show the levels between" });
    const menu = document.getElementById(more.getAttribute("aria-controls")!)!;
    more.focus();
    await user.keyboard("{Enter}");
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect(
      within(menu)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Projects", "Harbor", "Releases"]);
    await expectReadable();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Harbor");
    await user.keyboard("{Escape}");
    expect(more.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(more);
  });

  it("closes the menu with a press outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Breadcrumb items={items} max={3} />
        <button>Else</button>
      </>,
    );
    const more = screen.getByRole("button", { name: "Show the levels between" });
    await user.click(more);
    await user.click(screen.getByRole("button", { name: "Else" }));
    expect(more.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("Pagination", () => {
  it("always shows as many places", () => {
    expect(pageList(4, 2, 1)).toEqual([1, 2, 3, 4]);
    expect(pageList(12, 1, 1)).toEqual([1, 2, 3, 4, 5, 0, 12]);
    expect(pageList(12, 6, 1)).toEqual([1, 0, 5, 6, 7, 0, 12]);
    expect(pageList(12, 12, 1)).toEqual([1, 0, 8, 9, 10, 11, 12]);
    for (let at = 1; at <= 30; at++) {
      const list = pageList(30, at, 2);
      expect(list).toHaveLength(9);
      expect(list).toContain(at);
      expect(new Set(list.filter(Boolean)).size).toBe(list.filter(Boolean).length);
    }
  });

  it("goes from page to page and stops at the ends", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<Pagination pages={3} defaultValue={2} onValueChange={change} />);
    await expectReadable();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(change).toHaveBeenCalledExactlyOnceWith(3);
    expect(screen.getByRole("button", { name: "Page 3" }).getAttribute("aria-current")).toBe("page");
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("can be links", async () => {
    render(<Pagination pages={3} value={1} href={(page) => `#page-${page}`} />);
    expect(screen.getByRole("link", { name: "Page 2" }).getAttribute("href")).toBe("#page-2");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeTruthy();
    await expectReadable();
  });
});

describe("Card and List Group", () => {
  it("is one link, with buttons that still work", async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    render(
      <Card title="Harbor" href="#harbor" footer={<button onClick={press}>Star</button>}>
        Bookings
      </Card>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Harbor" })).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Star" }));
    expect(press).toHaveBeenCalledOnce();
    await expectReadable();
  });

  it("has rows to open, press and read", async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    render(
      <ListGroup
        label="Settings"
        items={[
          { label: "Profile", href: "#profile", selected: true },
          { label: "Sign out", onPress: press },
          { label: "Plan", detail: "Free" },
          { label: "Billing", href: "#billing", disabled: true },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Profile" }).getAttribute("aria-current")).toBe("true");
    await expectReadable();
    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(press).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Billing" }).getAttribute("href")).toBeNull();
  });
});

describe("Clipboard", () => {
  it("copies, and says so", async () => {
    const user = userEvent.setup();
    const copied = vi.fn();
    render(<Clipboard mode="field" label="Invite link" value="harbor.example" onCopied={copied} />);
    await expectReadable();
    await user.click(screen.getByRole("button", { name: "Copy Invite link" }));
    expect(await navigator.clipboard.readText()).toBe("harbor.example");
    expect(copied).toHaveBeenCalledExactlyOnceWith("harbor.example");
    expect(screen.getByRole("status").textContent).toBe("Copied");
  });

  it("says when it is not allowed", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("no"));
    render(<Clipboard value="x">Copy</Clipboard>);
    await act(() => user.click(screen.getByRole("button")));
    expect(screen.getByRole("status").textContent).toBe("Could not copy");
  });
});

describe("Typography", () => {
  it("keeps the outline apart from the size, and is read out", async () => {
    render(
      <Typography>
        <Heading level={1} size="small">
          Harbor
        </Heading>
        <Paragraph>
          Ferries <Text variant="mono">12</Text>{" "}
          <TextLink href="#a" external>
            times
          </TextLink>
        </Paragraph>
        <Blockquote cite="Noor">Slow is smooth.</Blockquote>
        <Figure src="data:," alt="A pier" caption="In the morning" ratio="1 / 1" />
        <List variant="numbers" items={["One", "Two"]} />
        <DescriptionList items={[{ term: "Takes", detail: "An hour" }]} />
        <Hr />
        <Hr label="or" />
      </Typography>,
    );
    expect(screen.getByRole("heading", { level: 1 }).className).toContain("text-base");
    expect(screen.getByRole("link", { name: /^times ?\(opens in a new tab\)$/ }).getAttribute("rel")).toContain(
      "noopener",
    );
    expect(screen.getByRole("list").tagName).toBe("OL");
    expect(screen.getByRole("img", { name: "A pier" })).toBeTruthy();
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    await expectReadable();
  });
});
