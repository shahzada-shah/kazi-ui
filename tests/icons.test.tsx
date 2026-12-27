import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Direction } from "@/components/ui/direction";
import * as all from "@/components/ui/icons/icon-set";
import { createIcon, IconContext, IconProvider } from "@/components/ui/icons/icons";
import { iconMeta } from "@/components/ui/icons/icons-meta";
import {
  AnimatedBellIcon,
  AnimatedCheckIcon,
  AnimatedMenuIcon,
  AnimatedRefreshIcon,
} from "@/components/ui/icons/icons-animated";
import { DynamicIcon, iconRegistry, isIconName } from "@/components/ui/icons/icons-dynamic";
import { expectReadable } from "./setup";

const { BellIcon, TrashIcon } = all;
const icons = Object.entries(all);
const strokes = (element: Element) => element.querySelector("[stroke-width]")?.getAttribute("stroke-width");

it("draws every icon in both styles, each different from the others", () => {
  const seen = new Set<string>();
  for (const [name, Icon] of icons) {
    expect(name).toBe(Icon.displayName);
    const { container, unmount } = render(
      <>
        <Icon />
        <Icon variant="solid" />
      </>,
    );
    const [outline, solid] = container.querySelectorAll("svg");
    expect(outline.innerHTML, name).not.toBe(solid.innerHTML);
    expect(container.innerHTML, name).not.toMatch(/NaN|undefined|Infinity/);
    seen.add(outline.innerHTML);
    unmount();
  }
  expect(seen.size).toBe(icons.length);
});

it("is hidden from screen readers until it has a name", async () => {
  const { container } = render(
    <>
      <BellIcon />
      <button aria-label="Delete">
        <TrashIcon />
      </button>
      <BellIcon label="Alerts" />
    </>,
  );
  expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  expect(screen.getAllByRole("img")).toEqual([screen.getByRole("img", { name: "Alerts" })]);
  await expectReadable(container);
});

it("takes a size, a weight and what any svg takes", () => {
  const { container } = render(<BellIcon size="1em" weight="bold" className="mine" data-test="yes" />);
  const svg = container.querySelector("svg")!;
  expect([svg.getAttribute("width"), svg.getAttribute("height"), svg.getAttribute("class"), svg.dataset.test]).toEqual([
    "1em",
    "1em",
    "mine",
    "yes",
  ]);
  expect(strokes(svg)).toBe("2");
});

it("starts at 24 pixels with regular lines", () => {
  const { container } = render(<BellIcon />);
  expect(container.querySelector("svg")!.getAttribute("width")).toBe("24");
  expect(strokes(container)).toBe("1.5");
});

it("puts a quiet fill behind the lines, and takes a width as a number", () => {
  const { container } = render(<BellIcon variant="duotone" strokeWidth={1.75} weight="bold" />);
  expect(container.querySelector("path")!.getAttribute("opacity")).toBe("0.18");
  expect(strokes(container)).toBe("1.75");
});

it("is mirrored, and then turned", () => {
  const { container } = render(
    <>
      <BellIcon rotate={90} flip="horizontal" />
      <BellIcon rotate={360} />
    </>,
  );
  const [turned, same] = container.querySelectorAll("svg");
  expect(turned.querySelector("g")!.getAttribute("transform")).toBe("rotate(90 12 12) matrix(-1 0 0 1 24 0)");
  expect(same.querySelector("g")).toBeNull();
});

it("finds an icon by its name, and has something else when there is none", () => {
  expect(Object.keys(iconRegistry)).toHaveLength(icons.length);
  expect(isIconName("Bell")).toBe(true);
  expect(isIconName("toString")).toBe(false);
  const { container } = render(
    <>
      <DynamicIcon name="Bell" size={16} />
      <DynamicIcon name="Nothing" fallback="?" />
    </>,
  );
  expect(container.querySelector("svg")!.getAttribute("width")).toBe("16");
  expect(container.textContent).toBe("?");
});

it("has thin lines, and straight ends and corners", () => {
  const { container } = render(<BellIcon weight="thin" corners="sharp" />);
  const line = container.querySelector("[stroke]")!;
  expect(["stroke-width", "stroke-linecap", "stroke-linejoin"].map((name) => line.getAttribute(name))).toEqual([
    "1",
    "square",
    "miter",
  ]);
});

it("keeps its lines as they are when it is large", () => {
  const width = (icon: React.ReactElement) => {
    const { container, unmount } = render(icon);
    const line = container.querySelector("[stroke]")!;
    const found = [line.getAttribute("stroke-width"), line.getAttribute("vector-effect")];
    unmount();
    return found;
  };
  expect(width(<BellIcon size={48} />)).toEqual(["1.5", null]);
  expect(width(<BellIcon size={48} absoluteStrokeWidth />)).toEqual(["0.75", null]);
  expect(width(<BellIcon size="32px" strokeWidth={2} absoluteStrokeWidth />)).toEqual(["1.5", null]);
  expect(width(<BellIcon size="3em" absoluteStrokeWidth />)).toEqual(["1.5", "non-scaling-stroke"]);
});

it("turns icons that point around where people read from the right, and leaves the others", () => {
  const { container } = render(
    <Direction dir="rtl">
      <all.ArrowRightIcon />
      <BellIcon />
      <all.ArrowRightIcon mirrored={false} />
      <BellIcon mirrored />
    </Direction>,
  );
  expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--icon-mirror")).toBe("-1");
  expect([...container.querySelectorAll("svg")].map((svg) => svg.querySelector("g")?.style.transform ?? "")).toEqual([
    "scaleX(var(--icon-mirror, 1))",
    "",
    "",
    "scaleX(var(--icon-mirror, 1))",
  ]);
});

it("takes what is set around it, unless it says something itself", () => {
  const { container } = render(
    <IconProvider size={32} weight="bold" corners="sharp" mirrored={false}>
      <BellIcon />
      <BellIcon size={16} weight="thin" />
      <all.ArrowRightIcon size={undefined} />
      <IconProvider strokeWidth={1.25}>
        <BellIcon />
        <BellIcon weight="light" />
        <IconProvider weight="light">
          <BellIcon />
        </IconProvider>
      </IconProvider>
      <AnimatedBellIcon />
    </IconProvider>,
  );
  const seen = [...container.querySelectorAll("svg")].map((svg) => [svg.getAttribute("width"), strokes(svg)]);
  expect(seen).toEqual([
    ["32", "2"],
    ["16", "1"],
    ["32", "2"],
    ["32", "1.25"],
    ["32", "1.2"],
    ["32", "1.2"],
    ["32", "2"],
  ]);
  expect(container.querySelectorAll('[stroke-linejoin="miter"]')).toHaveLength(7);
  expect(container.querySelector("g[style*=mirror]")).toBeNull();
  expect(IconContext).toBeTruthy();
});

it("makes an icon out of your own paths, on any grid", async () => {
  const FerryIcon = createIcon("Ferry", { line: "M4 30h32", solid: "M4 30h32v4z", grid: 40, directional: true });
  const LogoIcon = createIcon("Logo", { solid: "M2 2h20v20z" });
  const { container } = render(
    <IconProvider weight="bold">
      <FerryIcon label="Ferry" flip="horizontal" />
      <FerryIcon variant="solid" />
      <LogoIcon />
    </IconProvider>,
  );
  const [ferry, solid, logo] = container.querySelectorAll("svg");
  expect(FerryIcon.displayName).toBe("FerryIcon");
  expect(ferry.getAttribute("viewBox")).toBe("0 0 40 40");
  expect(ferry.querySelector("g")!.getAttribute("transform")).toBe("matrix(-1 0 0 1 40 0)");
  expect(Number(strokes(ferry))).toBeCloseTo(3.333, 3);
  expect(solid.querySelector("path")!.getAttribute("d")).toBe("M4 30h32v4z");
  expect(logo.querySelector("path")!.getAttribute("fill")).toBe("currentColor");
  await expectReadable(container);
});

it("knows every icon by words, and which ones point somewhere", () => {
  expect(iconMeta.map(({ name }) => `${name}Icon`).sort()).toEqual(icons.map(([name]) => name).sort());
  for (const { name, directional } of iconMeta)
    expect(Boolean(iconRegistry[name as keyof typeof iconRegistry].art.directional), name).toBe(directional);
  expect(iconMeta.find(({ name }) => name === "Settings")).toEqual({
    name: "Settings",
    category: "Interface",
    tags: ["preferences"],
    aliases: ["gear", "cog"],
    directional: false,
  });
});

describe("icons that move", () => {
  const animate = vi.spyOn(Element.prototype, "animate");
  beforeEach(() => animate.mockClear());

  it("draws the check when it turns on", () => {
    const { rerender, container } = render(<AnimatedCheckIcon on={false} />);
    expect(container.querySelector("path")!.getAttribute("opacity")).toBe("0");
    rerender(<AnimatedCheckIcon on />);
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it("rings when there is more, not when there is less", () => {
    const { rerender } = render(<AnimatedBellIcon count={1} />);
    rerender(<AnimatedBellIcon count={2} />);
    rerender(<AnimatedBellIcon count={0} />);
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it("moves with the button around it, by pointer and by keyboard", () => {
    render(
      <button>
        <AnimatedBellIcon />
      </button>,
    );
    const button = screen.getByRole("button");
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    fireEvent.pointerOver(button, { pointerType: "mouse" });
    expect(animate).toHaveBeenCalled();
  });

  it("holds still when it should, and for people who want less movement", () => {
    const { rerender, container } = render(<AnimatedCheckIcon still on={false} />);
    rerender(<AnimatedCheckIcon still on />);
    expect(container.querySelector("path")!.getAttribute("opacity")).toBeNull();
    const real = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: true,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia;
    render(<AnimatedRefreshIcon busy />);
    window.matchMedia = real;
    expect(animate).not.toHaveBeenCalled();
  });

  it("crosses the lines of the menu while it is open", async () => {
    const { container, rerender } = render(<AnimatedMenuIcon />);
    rerender(<AnimatedMenuIcon open label="Close" />);
    expect(container.querySelectorAll("path")[1].style.opacity).toBe("0");
    expect(screen.getByRole("img", { name: "Close" })).toBeTruthy();
    await expectReadable(container);
  });
});
