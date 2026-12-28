"use client";

import { Fragment, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { CadFrame } from "./cad-frame";
import { dress, panel } from "./dress";
import { writeQuantity } from "./quantity";
import { Sideways } from "./sideways";

export type CircuitKind =
  | "wire"
  | "resistor"
  | "capacitor"
  | "inductor"
  | "battery"
  | "source"
  | "ac"
  | "current"
  | "lamp"
  | "motor"
  | "switch"
  | "diode"
  | "led"
  | "fuse"
  | "voltmeter"
  | "ammeter"
  | "ground";
/** A place on the grid: how far from the left, and how far from the top. */
export type CircuitPoint = readonly [x: number, y: number];
export type CircuitPart = {
  id: string;
  kind: CircuitKind;
  /** Where it starts. For a source it is the plus, and for a diode the side that current goes in. */
  from: CircuitPoint;
  /** Where it ends. A ground has only a start. */
  to?: CircuitPoint;
  /** Corners a wire goes around. */
  via?: readonly CircuitPoint[];
  /** Its name, such as `R1`. */
  name?: string;
  /** How much it has, in ohms, farads, henries, volts or amperes. */
  value?: number;
  /** The side its name is on. */
  side?: "start" | "end";
};
export type CircuitBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The parts and the wires between them. Those that meet at a place are connected. */
    parts?: readonly CircuitPart[];
    /** The switches that are closed. */
    closed?: readonly string[];
    /** The parts and wires with current in them. Dots run along each, from its start to its end. */
    live?: readonly string[];
    /** What it is, for screen readers. */
    label?: string;
    /** How wide a cell of the grid is, in pixels. */
    cell?: number;
    /** Resistors as a box, or as a zigzag. */
    symbols?: "box" | "zigzag";
    /** Runs with the id of a part someone pressed. */
    onPartPress?: (id: string) => void;
    /** Lets people zoom, and drag it around. */
    zooms?: boolean;
    /** How tall the frame is that it zooms in, in pixels. */
    height?: number;
    /** What it says without parts. */
    empty?: ReactNode;
  };

const NONE: readonly CircuitPart[] = [];
const OPEN: readonly string[] = [];
export const circuitUnits: Partial<Record<CircuitKind, string>> = {
  resistor: "Ω",
  lamp: "Ω",
  motor: "Ω",
  capacitor: "F",
  inductor: "H",
  battery: "V",
  source: "V",
  ac: "V",
  current: "A",
  fuse: "A",
};
const kinds: Record<CircuitKind, string> = {
  wire: "wire",
  resistor: "resistor",
  capacitor: "capacitor",
  inductor: "inductor",
  battery: "battery",
  source: "voltage source",
  ac: "AC source",
  current: "current source",
  lamp: "lamp",
  motor: "motor",
  switch: "switch",
  diode: "diode",
  led: "LED",
  fuse: "fuse",
  voltmeter: "voltmeter",
  ammeter: "ammeter",
  ground: "ground",
};
/** Half of how long each symbol is. The rest up to its ends is wire. */
const half: Partial<Record<CircuitKind, number>> = {
  resistor: 18,
  capacitor: 4,
  inductor: 18,
  battery: 4,
  switch: 13,
  diode: 8,
  led: 8,
  fuse: 15,
};
const ROUND = 14;

/** Drawn lying down around a middle. Letters and signs are turned back, so they stand upright. */
export function CircuitSymbol({
  kind,
  angle,
  closed,
  box,
  mirrored = false,
}: {
  kind: CircuitKind;
  angle: number;
  closed: boolean;
  box: boolean;
  /** It stands in something that swaps left and right. */
  mirrored?: boolean;
}) {
  const upright = (x: number, child: ReactNode) => (
    <g transform={`translate(${x} 0) rotate(${mirrored ? angle : -angle})${mirrored ? " scale(-1 1)" : ""}`}>{child}</g>
  );
  const letter = (text: string) =>
    upright(
      0,
      <text y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="500" fill="currentColor" stroke="none">
        {text}
      </text>,
    );
  const ring = (child?: ReactNode) => (
    <>
      <circle r={ROUND} />
      {child}
    </>
  );
  switch (kind) {
    case "resistor":
      return box ? (
        <rect x="-18" y="-7" width="36" height="14" rx="1.5" />
      ) : (
        <path d="M-18 0L-15-7L-9 7L-3-7L3 7L9-7L15 7L18 0" />
      );
    case "capacitor":
      return <path d="M-4-12V12M4-12V12" />;
    case "inductor":
      return <path d="M-18 0A6 6 0 0 1-6 0A6 6 0 0 1 6 0A6 6 0 0 1 18 0" />;
    case "battery":
      return (
        <>
          <path d="M-4-13V13" />
          <path d="M4-6.5V6.5" strokeWidth="3" strokeLinecap="butt" />
        </>
      );
    case "source":
      return ring(
        <>
          {upright(-6, <path d="M-3 0H3M0-3V3" />)}
          {upright(6.5, <path d="M-3 0H3" />)}
        </>,
      );
    case "ac":
      return ring(upright(0, <path d="M-8 0C-5.5-7-2.5-7 0 0S5.5 7 8 0" />));
    case "current":
      return ring(<path d="M-8 0H8M3.5-4.5L8 0L3.5 4.5" />);
    case "lamp":
      return ring(<path d="M-9.9-9.9L9.9 9.9M9.9-9.9L-9.9 9.9" />);
    case "motor":
      return ring(letter("M"));
    case "voltmeter":
      return ring(letter("V"));
    case "ammeter":
      return ring(letter("A"));
    case "switch":
      return (
        <>
          <circle cx="-10.5" r="2.5" />
          <circle cx="10.5" r="2.5" />
          <path
            d="M-8.5-1.5L10.5-1.5"
            className="transition-transform duration-150 motion-reduce:transition-none"
            style={{ transformOrigin: "-8.5px -1.5px", transform: `rotate(${closed ? -3 : -30}deg)` }}
          />
        </>
      );
    case "diode":
    case "led":
      return (
        <>
          <path d="M-8-8.5L8 0L-8 8.5ZM8-8.5V8.5" />
          {kind === "led" && <path d="M0-12L6-18M2.5-18H6V-14.5M8-12L14-18M10.5-18H14V-14.5" strokeWidth="1.25" />}
        </>
      );
    case "fuse":
      return <path d="M-15-6H15V6H-15ZM-15 0H15" />;
    default:
      return null;
  }
}

export function CircuitBase({
  parts = NONE,
  closed = OPEN,
  label = "Circuit",
  cell = 48,
  symbols = "zigzag",
  onPartPress,
  zooms = false,
  height = 340,
  empty = "No parts",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  can = () => true,
  says,
  lit,
  live = OPEN,
  flow = (part, path) =>
    live.includes(part.id) && <path d={path} strokeWidth="4" className="kazi-flow stroke-(--btn-live)" />,
  foot,
  ...props
}: CircuitBaseProps & {
  /** Whether a press on this part does something. */
  can?: (part: CircuitPart) => boolean;
  /** What stands in place of its value. */
  says?: (part: CircuitPart) => string | undefined;
  /** How bright it is, from 0 to 1. */
  lit?: (part: CircuitPart) => number;
  /** Drawn over the wires and the leads: each gets its path, from start to end. */
  flow?: (part: CircuitPart, path: string) => ReactNode;
  /** Under it. It gets the part someone points at. */
  foot?: (near: CircuitPart | undefined) => ReactNode;
}) {
  const [near, setNear] = useState<string | null>(null);
  const all = parts.flatMap(({ from, to, via }) => [from, ...(via ?? []), ...(to ? [to] : [])]);
  const left = Math.min(...all.map(([x]) => x));
  const top = Math.min(...all.map(([, y]) => y));
  const wide = Math.max(...all.map(([x]) => x)) - left;
  const tall = Math.max(...all.map(([, y]) => y)) - top;
  const [padX, padY] = [76, 56];
  const place = ([x, y]: CircuitPoint) => [(x - left) * cell + padX, (y - top) * cell + padY] as const;
  // Where three ends meet, a dot says that they are joined.
  const meets = new Map<string, { at: CircuitPoint; count: number }>();
  for (const { from, to } of parts)
    for (const at of to ? [from, to] : [from]) {
      const key = at.join();
      meets.set(key, { at, count: (meets.get(key)?.count ?? 0) + 1 });
    }
  const tell = (part: CircuitPart) =>
    says?.(part) ?? (part.value === undefined ? undefined : writeQuantity(part.value, circuitUnits[part.kind]));
  const spell = (part: CircuitPart) =>
    [
      part.name ?? kinds[part.kind],
      part.name && kinds[part.kind],
      tell(part),
      part.kind === "switch" && (closed.includes(part.id) ? "closed" : "open"),
    ]
      .filter(Boolean)
      .join(", ");

  const draw = (part: CircuitPart) => {
    const [x1, y1] = place(part.from);
    if (part.kind === "ground" || !part.to)
      return (
        <g key={part.id} transform={`translate(${x1} ${y1})`}>
          <path d="M0 0V12M-10 12H10M-6 17H6M-2.5 22H2.5" />
        </g>
      );
    const [x2, y2] = place(part.to);
    if (part.kind === "wire") {
      const path = [part.from, ...(part.via ?? []), part.to].map((at) => place(at).join(" ")).join("L");
      return (
        <Fragment key={part.id}>
          <path d={`M${path}`} />
          {flow?.(part, `M${path}`)}
        </Fragment>
      );
    }
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const far = Math.hypot(x2 - x1, y2 - y1) / 2;
    const own = half[part.kind] ?? ROUND;
    const leads = `M${-far} 0H${-own}M${own} 0H${far}`;
    const upright = Math.abs(Math.abs(angle) - 90) < 45;
    const start = part.side === "start";
    const value = tell(part);
    const glow = lit?.(part) ?? 0;
    const pressed = onPartPress && can(part);
    const room = Math.min(far - 4, 24);
    const text = upright
      ? { x: start ? -22 : part.kind === "led" ? 27 : 22, textAnchor: start ? ("end" as const) : ("start" as const) }
      : { x: 0, textAnchor: "middle" as const };
    const lines = [part.name, value].filter(Boolean);
    return (
      <g
        key={part.id}
        transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}
        onPointerEnter={() => setNear(part.id)}
        onPointerLeave={() => setNear(null)}
        {...(pressed && {
          role: "button",
          tabIndex: 0,
          "aria-label": spell(part),
          "aria-pressed": part.kind === "switch" ? closed.includes(part.id) : undefined,
          onFocus: () => setNear(part.id),
          onBlur: () => setNear(null),
          onClick: () => onPartPress(part.id),
          onKeyDown: (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            onPartPress(part.id);
          },
          className: "group/part cursor-pointer outline-none",
        })}
      >
        <g transform={`rotate(${angle})`}>
          <rect
            x={-room}
            y="-20"
            width={room * 2}
            height="40"
            rx="6"
            fill="transparent"
            strokeWidth="1"
            className={cn(
              "stroke-transparent transition-[fill] duration-150",
              pressed && "group-hover/part:fill-(--btn-soft) group-focus-visible/part:stroke-(--btn-muted)",
            )}
          />
          <path d={leads} />
          {flow?.(part, leads)}
          {glow > 0 &&
            (part.kind === "led" ? (
              <path d="M-8-8.5L8 0L-8 8.5Z" fill="var(--btn-hue-5)" stroke="none" opacity={glow} />
            ) : (
              <circle r={ROUND} fill="var(--btn-hue-5)" stroke="none" opacity={glow * 0.5} />
            ))}
          <CircuitSymbol kind={part.kind} angle={angle} closed={closed.includes(part.id)} box={symbols === "box"} />
        </g>
        {lines.map((each, index) => (
          <text
            key={index}
            {...text}
            y={
              upright
                ? lines.length === 1
                  ? 4
                  : index * 15 - 3
                : start
                  ? 32 + index * 15
                  : -22 - (lines.length - 1 - index) * 15
            }
            fontSize="12"
            stroke="none"
            className={cn(
              part.name && index === 0 ? "fill-(--btn-text) font-medium" : "fill-(--btn-hue-5)",
              "tabular-nums",
            )}
          >
            {each}
          </text>
        ))}
      </g>
    );
  };
  const size = [wide * cell + padX * 2, tall * cell + padY * 2] as const;
  const list = (
    <ul className="sr-only">
      {parts
        .filter((part) => part.kind !== "wire" && !(onPartPress && can(part)))
        .map((part) => (
          <li key={part.id}>{spell(part)}</li>
        ))}
    </ul>
  );
  const drawing = (
    <>
      {parts.map(draw)}
      {[...meets].map(([key, { at, count }]) => {
        const [cx, cy] = place(at);
        return count > 2 && <circle key={key} cx={cx} cy={cy} r="3" fill="currentColor" stroke="none" />;
      })}
    </>
  );
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      {parts.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <>
          {zooms ? (
            <>
              {list}
              <CadFrame {...{ label, size, height, motion }}>{drawing}</CadFrame>
            </>
          ) : (
            // It scrolls sideways where there is no room, also with the arrow keys.
            <Sideways label={label}>
              {list}
              <svg
                aria-hidden={onPartPress ? undefined : true}
                viewBox={`0 0 ${size[0]} ${size[1]}`}
                width={size[0]}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mx-auto block h-auto max-w-full text-(--btn-tone) select-none"
                // It gets a little smaller before it has to scroll.
                style={{ minWidth: size[0] * 0.7 }}
              >
                {drawing}
              </svg>
            </Sideways>
          )}
          {foot && (
            <div className={cn("border-t border-(--btn-line) px-4 py-3 text-(--btn-muted)", fact, "text-[0.8125rem]")}>
              {foot(parts.find(({ id }) => id === near))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
