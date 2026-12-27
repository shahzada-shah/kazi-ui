import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Chart } from "@/components/ui/chart";
import { ChatBubble } from "@/components/ui/chat-bubble";
import { DeviceMockup } from "@/components/ui/device-mockup";
import { Editor } from "@/components/ui/editor";
import { FileInput } from "@/components/ui/file-input";
import { Footer } from "@/components/ui/footer";
import { Gallery } from "@/components/ui/gallery";
import { Input } from "@/components/ui/input";
import { Jumbotron } from "@/components/ui/jumbotron";
import { MegaMenu } from "@/components/ui/mega-menu";
import { Navbar } from "@/components/ui/navbar";
import { ticks } from "@/components/ui/parts/chart-parts";
import { readTime, writeTime } from "@/components/ui/parts/day-time";
import { fileSize } from "@/components/ui/parts/file-size";
import { qrCode } from "@/components/ui/parts/qr";
import { cleanHtml } from "@/components/ui/parts/rich-text";
import { Popover } from "@/components/ui/popover";
import { QrCode } from "@/components/ui/qr-code";
import { RangeSlider } from "@/components/ui/range-slider";
import { Rating } from "@/components/ui/rating";
import { Sidebar } from "@/components/ui/sidebar";
import { SpeedDial } from "@/components/ui/speed-dial";
import { Stepper } from "@/components/ui/stepper";
import { Table } from "@/components/ui/table";
import { Timeline } from "@/components/ui/timeline";
import { Timepicker } from "@/components/ui/timepicker";
import { Video } from "@/components/ui/video";
import { expectReadable } from "./setup";

const touch = (user: ReturnType<typeof userEvent.setup>, target: Element) =>
  user.pointer([
    { keys: "[TouchA>]", target },
    { keys: "[/TouchA]", target },
  ]);

describe("Popover", () => {
  it("opens with the keyboard, takes the focus in and gives it back", async () => {
    const user = userEvent.setup();
    render(
      <Popover title="Share" content={<input aria-label="Mail" />}>
        <Button>Open it</Button>
      </Popover>,
    );
    const button = screen.getByRole("button", { name: "Open it" });
    button.focus();
    await user.keyboard("{Enter}");
    const panel = screen.getByRole("dialog", { name: "Share", hidden: true });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    expect(document.activeElement).toBe(panel);
    await expectReadable();
    await user.keyboard("{Escape}");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("closes with a tap outside, and from inside", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <>
        <Popover onOpenChange={change} content={(close) => <button onClick={close}>Done</button>}>
          <Button>Open it</Button>
        </Popover>
        <p>Else</p>
      </>,
    );
    const button = screen.getByRole("button", { name: "Open it" });
    await touch(user, button);
    await touch(user, screen.getByText("Else"));
    expect(button.getAttribute("aria-expanded")).toBe("false");
    await user.click(button);
    await user.click(screen.getByText("Done"));
    expect(change.mock.calls.map(([open]) => open)).toEqual([true, false, true, false]);
    expect(document.activeElement).toBe(button);
  });
});

describe("Table", () => {
  it("is a table with names for its rows and columns", async () => {
    render(
      <Table
        caption="Ferries"
        columns={[
          { key: "line", name: "Line" },
          { key: "seats", name: "Seats", align: "end", render: (row) => <b>{row.seats}</b> },
        ]}
        rows={[{ line: "Island", seats: 12 }]}
      />,
    );
    expect(screen.getByRole("table", { name: "Ferries" })).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Island" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Line", "Seats"]);
    expect(screen.getByRole("cell", { name: "12" })).toBeTruthy();
    await expectReadable();
  });

  it("says when there is nothing in it", () => {
    render(<Table columns={[{ key: "a", name: "A" }]} empty="No ferries" />);
    expect(screen.getByRole("cell", { name: "No ferries" })).toBeTruthy();
  });
});

describe("Chart", () => {
  it("finds round numbers for its axis", () => {
    expect(ticks(0, 402)).toEqual([0, 200, 400, 600]);
    expect(ticks(-12, 30)).toEqual([-20, 0, 20, 40]);
    expect(ticks(0, 0.3)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(ticks(5, 5).length).toBeGreaterThan(1);
  });

  it.each(["line", "area", "column", "bar"] as const)("has the same numbers in a table, as %s", async (variant) => {
    const { container } = render(
      <Chart
        variant={variant}
        title="Tickets"
        labels={["Jan", "Feb", "Mar"]}
        series={[
          { name: "Online", values: [12, null, -4] },
          { name: "Pier", values: [3, 4, 5] },
        ]}
        format={(value) => `${value} t`}
      />,
    );
    const table = screen.getByRole("table", { name: "Tickets" });
    expect(within(table).getByRole("cell", { name: "-4 t" })).toBeTruthy();
    expect(within(table).getByRole("cell", { name: "No number" })).toBeTruthy();
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
    await expectReadable();
  });

  it("says when there are no numbers", () => {
    render(<Chart title="Tickets" />);
    expect(screen.getByText("No numbers yet")).toBeTruthy();
  });
});

describe("Editor", () => {
  it("keeps only the text the toolbar can make", () => {
    expect(
      cleanHtml(`<p onclick="x()">Hi <b style="color:red">you</b><script>x()</script><img src=x onerror=x()></p>`),
    ).toBe("<p>Hi <b>you</b></p>");
    expect(
      cleanHtml(
        `<a href="javascript:x()">a</a><a href="https://b.example" target="_blank">b</a><a href=" JaVaScript:x()">c</a><a href="//d.example">d</a>`,
      ),
    ).toBe(`<a>a</a><a href="https://b.example">b</a><a>c</a><a>d</a>`);
    expect(cleanHtml(`<table><tr><td>One</td></tr></table><svg><a href="#">x</a></svg><font>Two</font>`)).toBe(
      "OneTwo",
    );
  });

  it("hears what is written, and has a toolbar for the arrow keys", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <form>
        <Editor label="Notes" hint="Be short" name="notes" defaultValue="<p>Hello</p>" onValueChange={change} />
      </form>,
    );
    const area = screen.getByRole("textbox", { name: "Notes" });
    expect(area.innerHTML).toBe("<p>Hello</p>");
    await expectReadable();
    area.innerHTML = "<p>Bye <script>x</script></p>";
    fireEvent.input(area);
    expect(change).toHaveBeenLastCalledWith("<p>Bye </p>");
    expect(new FormData(container.querySelector("form")!).get("notes")).toBe("<p>Bye </p>");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Bold" }));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Italic" }));
    await user.click(screen.getByRole("button", { name: "Link" }));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Address" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("textbox", { name: "Address" })).toBeNull();
  });

  it("runs what a button stands for", async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    Object.assign(document, { execCommand: run });
    render(<Editor label="Notes" />);
    await user.click(screen.getByRole("button", { name: "Heading" }));
    expect(run).toHaveBeenCalledWith("formatBlock", false, "h2");
    await user.click(screen.getByRole("button", { name: "Link" }));
    await user.keyboard("kaziui.com{Enter}");
    expect(run).toHaveBeenCalledWith("insertHTML", false, `<a href="https://kaziui.com">kaziui.com</a>`);
    Reflect.deleteProperty(document, "execCommand");
  });
});

describe("Carousel", () => {
  it("goes with the buttons, the lines and the arrow keys, and hides the rest", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <Carousel label="Harbor" onValueChange={change}>
        <p>One</p>
        <p>Two</p>
        <p>Three</p>
      </Carousel>,
    );
    await expectReadable();
    const slide = (text: string) => screen.getByText(text).closest("[data-slide]")!;
    const next = screen.getByRole("button", { name: "Next slide" }) as HTMLButtonElement;
    await user.click(next);
    expect(slide("One").hasAttribute("inert")).toBe(true);
    expect(slide("Two").hasAttribute("inert")).toBe(false);
    await user.keyboard("{ArrowRight}");
    expect(next.disabled).toBe(true);
    await touch(user, screen.getByRole("button", { name: "1 of 3" }));
    expect(change.mock.calls.map(([at]) => at)).toEqual([1, 2, 0]);
  });

  it("goes around when it may", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <Carousel loop onValueChange={change}>
        <p>One</p>
        <p>Two</p>
      </Carousel>,
    );
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(change).toHaveBeenCalledExactlyOnceWith(1);
  });
});

it("shows pictures with words for each, and links", async () => {
  render(
    <Gallery
      label="Harbor"
      items={[
        { src: "data:,", alt: "A pier", caption: "North" },
        { src: "data:,", alt: "A ferry", href: "#ferry" },
      ]}
    />,
  );
  expect(screen.getAllByRole("img").map((image) => image.getAttribute("alt"))).toEqual(["A pier", "A ferry"]);
  expect(screen.getByRole("link", { name: "A ferry" })).toBeTruthy();
  await expectReadable();
});

describe("File Input", () => {
  it("says which file, and lets go of it", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<FileInput label="Contract" hint="PDF" onValueChange={change} />);
    const file = new File(["x".repeat(2048)], "harbor.pdf", { type: "application/pdf" });
    const input = screen.getByLabelText("Contract") as HTMLInputElement;
    await expectReadable();
    await user.upload(input, file);
    expect(screen.getByText("harbor.pdf")).toBeTruthy();
    expect(screen.getByText("2.0 KB")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Take the file away" }));
    expect(change.mock.calls.map(([each]) => each)).toEqual([file, null]);
    expect(document.activeElement).toBe(input);
  });

  it("writes how large a file is", () => {
    expect([0, 12, 1500, 24_000_000, 3.2e9].map(fileSize)).toEqual(["0 B", "12 B", "1.5 KB", "24 MB", "3.2 GB"]);
  });
});

describe("Range Slider", () => {
  it("has a name and says its value in words", async () => {
    const change = vi.fn();
    render(
      <RangeSlider
        label="How far"
        min={0}
        max={50}
        step={5}
        defaultValue={10}
        format={(value) => `${value} km`}
        onValueChange={change}
      />,
    );
    const slider = screen.getByRole("slider", { name: "How far" });
    expect(slider.getAttribute("aria-valuetext")).toBe("10 km");
    await expectReadable();
    fireEvent.change(slider, { target: { value: "25" } });
    expect(change).toHaveBeenCalledExactlyOnceWith(25);
    expect(screen.getByText("25 km")).toBeTruthy();
  });
});

describe("Timepicker", () => {
  it("reads what people type", () => {
    const read = {
      "9": "09:00",
      "930": "09:30",
      "9.30": "09:30",
      "14h30": "14:30",
      "2:30 pm": "14:30",
      "12am": "00:00",
      "12 p.m.": "12:00",
      "1430": "14:30",
      "24:00": null,
      "9:75": null,
      "13pm": null,
      soon: null,
    };
    for (const [text, time] of Object.entries(read)) expect(readTime(text), text).toBe(time);
    expect([writeTime("00:05", true), writeTime("14:30", true), writeTime("14:30", false)]).toEqual([
      "12:05 AM",
      "2:30 PM",
      "14:30",
    ]);
  });

  it("takes typing and arrow keys, and stays within its limits", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { container } = render(
      <form>
        <Timepicker label="Leaves" name="time" min="09:00" max="17:00" onValueChange={change} />
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "Leaves" }) as HTMLInputElement;
    await expectReadable();
    await user.type(input, "10.10{Enter}");
    expect(input.value).toBe("10:10 AM");
    await user.keyboard("{ArrowUp}");
    expect(input.value).toBe("10:15 AM");
    await user.keyboard("{ArrowDown}{PageDown}{PageDown}");
    expect(input.value).toBe("9:00 AM");
    expect(new FormData(container.querySelector("form")!).get("time")).toBe("09:00");
    await user.clear(input);
    await user.type(input, "nonsense");
    await user.tab();
    expect(input.value).toBe("9:00 AM");
    await user.clear(input);
    await user.tab();
    expect(change).toHaveBeenLastCalledWith(null);
  });

  it("follows the language", () => {
    render(<Timepicker label="Abfahrt" locale="de-DE" defaultValue="14:30" />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("14:30");
  });
});

describe("Rating", () => {
  it("is a group of radio buttons", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<Rating label="Trip" onValueChange={change} error="Pick one" />);
    expect(screen.getByRole("radiogroup", { name: "Trip" })).toBeTruthy();
    await expectReadable();
    await touch(user, screen.getByRole("radio", { name: "4 of 5 stars" }));
    expect(change).toHaveBeenLastCalledWith(4);
    await user.keyboard("{ArrowRight}");
    expect(change).toHaveBeenLastCalledWith(5);
  });

  it("is one picture when it only shows", async () => {
    render(<Rating readOnly value={3} label="Food" />);
    expect(screen.getByRole("img", { name: "Food: 3 of 5 stars" })).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    await expectReadable();
  });
});

describe("Stepper and Timeline", () => {
  it.each([false, true])("says which step is now, upright %s", async (vertical) => {
    render(<Stepper steps={["Trip", "Seats", "Pay"]} value={1} vertical={vertical} />);
    const steps = screen.getAllByRole("listitem");
    expect(steps.map((step) => step.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(steps[0].textContent).toContain("done");
    await expectReadable();
  });

  it("keeps times for machines", async () => {
    const { container } = render(
      <Timeline
        label="Delivery"
        items={[
          { title: "Packed", time: "09:12", dateTime: "2026-06-24T09:12", children: "By Noor" },
          { title: "Lost", tone: "danger" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe("2026-06-24T09:12");
    await expectReadable();
  });
});

it("says how far a message came", async () => {
  render(
    <>
      <ChatBubble name="Noor" time="09:41">
        Hello
      </ChatBubble>
      <ChatBubble side="sent" state="failed">
        Bye
      </ChatBubble>
    </>,
  );
  expect(screen.getByRole("status").textContent).toContain("Not sent");
  await expectReadable();
});

describe("QR Code", () => {
  it("makes squares of the right size, and nothing when it is too long", () => {
    expect(qrCode("a")).toHaveLength(21);
    expect(qrCode("x".repeat(600))).toHaveLength(93);
    expect(qrCode("x".repeat(700))).toBeNull();
  });

  // Read with a camera's own reader when it was made. A change here has to be read again.
  it("makes the same code every time", () => {
    expect(
      qrCode("https://kaziui.com")!
        .map((row) => row.map(Number).join(""))
        .join("\n"),
    ).toMatchSnapshot();
  });

  it("has words for people who cannot scan it", async () => {
    render(
      <>
        <QrCode value="https://kaziui.com" label="Opens kaziui.com" />
        <QrCode value={"x".repeat(700)} />
      </>,
    );
    expect(screen.getByRole("img", { name: "Opens kaziui.com" })).toBeTruthy();
    expect(screen.getByRole("alert")).toBeTruthy();
    await expectReadable();
  });
});

describe("Places to go", () => {
  it("opens and closes what is under a place in a Sidebar", async () => {
    const user = userEvent.setup();
    render(
      <Sidebar
        groups={[
          {
            label: "Work",
            items: [
              { label: "Home", href: "#home", current: true },
              { label: "Projects", items: [{ label: "Harbor", href: "#harbor" }] },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    const button = screen.getByRole("button", { name: "Projects" });
    const under = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(under.hasAttribute("inert")).toBe(true);
    button.focus();
    await user.keyboard("{Enter}");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(under.hasAttribute("inert")).toBe(false);
    await expectReadable();
  });

  it("starts open around the page people are on", () => {
    render(
      <Sidebar groups={[{ items: [{ label: "Projects", items: [{ label: "Harbor", href: "#", current: true }] }] }]} />,
    );
    expect(screen.getByRole("button", { name: "Projects" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("moves the links of a Navbar into a menu", async () => {
    const user = userEvent.setup();
    render(<Navbar logo="Harbor" items={[{ label: "Trips", href: "#trips", current: true }]} />);
    expect(screen.getByRole("banner")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Menu" });
    await touch(user, button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
    await expectReadable();
  });

  it("moves through a Mega Menu with the arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <MegaMenu
        label="Products"
        groups={[
          { label: "Travel", items: [{ label: "Tickets", href: "#t" }] },
          { label: "Plan", items: [{ label: "Map", href: "#m" }] },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Products" });
    button.focus();
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Tickets"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Map");
    await expectReadable();
    await user.keyboard("{Escape}");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("marks the page in a Bottom Navigation", async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    render(
      <BottomNavigation
        hideLabels
        items={[
          { label: "Home", href: "#", icon: "h", current: true },
          { label: "Add", icon: "+", onPress: press },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    await touch(user, screen.getByRole("button", { name: "Add" }));
    expect(press).toHaveBeenCalledOnce();
    await expectReadable();
  });

  it("names the groups of a Footer", async () => {
    render(
      <Footer
        logo="Harbor"
        groups={[{ label: "Help", items: [{ label: "Questions", href: "#q" }] }]}
        copyright="© Harbor"
      />,
    );
    expect(screen.getByRole("contentinfo")).toBeTruthy();
    expect(screen.getByRole("list", { name: "Help" })).toBeTruthy();
    await expectReadable();
  });
});

describe("Speed Dial", () => {
  it("opens upward with the keyboard, and does what is picked", async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    render(
      <SpeedDial
        label="Add"
        actions={[
          { label: "Note", icon: "n", onPress: press },
          { label: "Photo", icon: "p" },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Add" });
    button.focus();
    await user.keyboard("{ArrowUp}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Note" })));
    await expectReadable();
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Photo" }));
    await user.keyboard("{Escape}");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
    await touch(user, button);
    await touch(user, screen.getByRole("button", { name: "Note" }));
    expect(press).toHaveBeenCalledOnce();
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });
});

it("frames films, phones and the start of a page", async () => {
  const { container } = render(
    <>
      <Video label="Harbor" caption="A minute">
        <track kind="captions" src="data:," />
      </Video>
      <DeviceMockup src="data:," alt="Trips" />
      <Jumbotron title="Across the bay" lead="In twenty minutes" actions={<Button>Go</Button>} />
    </>,
  );
  expect(container.querySelector("video")?.controls).toBe(false);
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  expect(screen.getByRole("slider", { name: "Where it plays" })).toBeTruthy();
  expect(screen.getByRole("img", { name: "Trips" })).toBeTruthy();
  expect(screen.getByRole("heading", { level: 1, name: "Across the bay" })).toBeTruthy();
  await expectReadable();
});

describe("Input with a minus and a plus", () => {
  it("goes by its step and stops at the ends", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <Input type="number" label="Seats" stepper min={1} max={5} step={2} defaultValue={1} onValueChange={change} />,
    );
    const [less, more] = ["Less", "More"].map((name) => screen.getByRole("button", { name }) as HTMLButtonElement);
    expect(less.disabled).toBe(true);
    await user.click(more);
    await touch(user, more);
    expect(change.mock.calls.map(([value]) => value)).toEqual(["3", "5"]);
    expect(more.disabled).toBe(true);
    await expectReadable();
  });

  it("works when the app keeps the value, and only on numbers", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <>
        <Input type="number" aria-label="Seats" stepper value={2} onValueChange={change} />
        <Input aria-label="Name" stepper />
      </>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Less" }));
    expect(change).toHaveBeenCalledExactlyOnceWith("1");
    expect((screen.getByLabelText("Seats") as HTMLInputElement).value).toBe("2");
  });
});
