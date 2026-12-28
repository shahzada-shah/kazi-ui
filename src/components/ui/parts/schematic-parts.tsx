import type { ReactNode } from "react";
import type { CadAt, CadBox } from "./cad-view";
import { CircuitSymbol, circuitUnits, type CircuitKind } from "./circuit-base";
import { writeQuantity } from "./quantity";

export type SchematicKind =
  | Exclude<CircuitKind, "wire">
  | "potentiometer"
  | "transformer"
  | "npn"
  | "pnp"
  | "nmos"
  | "opamp"
  | "and"
  | "or"
  | "not"
  | "nand"
  | "nor"
  | "xor"
  | "chip"
  | "terminal";
export type SchematicPart = {
  id: string;
  kind: SchematicKind;
  /** The middle of it. */
  at: CadAt;
  /** How far it is turned, clockwise. */
  turn?: 0 | 90 | 180 | 270;
  /** Left and right are swapped. */
  flip?: boolean;
  /** Its name, such as `R1`. */
  name?: string;
  /** How much it has, in ohms, farads, henries, volts or amperes. */
  value?: number;
  /** A switch that is closed. */
  closed?: boolean;
  /** The layer it is on. */
  layer?: string;
};
export type SchematicWire = { id: string; points: readonly CadAt[]; layer?: string };
export type SchematicNote = { id: string; at: CadAt; text: string; layer?: string };
export type Schematic = {
  parts?: readonly SchematicPart[];
  wires?: readonly SchematicWire[];
  notes?: readonly SchematicNote[];
};
export type SchematicGroup = "Basics" | "Sources" | "Switches and meters" | "Semiconductors" | "Logic";

type Facts = {
  title: string;
  /** What it says where there is little room. */
  short?: string;
  /** What its name starts with. */
  letter: string;
  group: SchematicGroup;
  pins: readonly CadAt[];
  /** Half of how wide and high it is, in units. */
  half: CadAt;
  value?: number;
  words?: string;
};
const two: readonly CadAt[] = [
  [-1, 0],
  [1, 0],
];
const gate: readonly CadAt[] = [
  [-1, -0.5],
  [-1, 0.5],
  [1, 0],
];
const legs: readonly CadAt[] = [
  [-1, 0],
  [0, -1],
  [0, 1],
];
const flat: CadAt = [1, 0.4];
const tall: CadAt = [1, 0.75];

export const facts: Record<SchematicKind, Facts> = {
  resistor: { title: "Resistor", letter: "R", group: "Basics", pins: two, half: flat, value: 1000, words: "ohm" },
  capacitor: { title: "Capacitor", letter: "C", group: "Basics", pins: two, half: flat, value: 1e-7, words: "farad" },
  inductor: {
    title: "Inductor",
    letter: "L",
    group: "Basics",
    pins: two,
    half: flat,
    value: 1e-3,
    words: "coil henry",
  },
  potentiometer: {
    title: "Potentiometer",
    short: "Trimmer",
    letter: "RV",
    group: "Basics",
    pins: [...two, [0, -1]],
    half: [1, 1],
    value: 10000,
    words: "variable resistor trimmer",
  },
  transformer: {
    title: "Transformer",
    letter: "T",
    group: "Basics",
    pins: [
      [-1, -0.5],
      [-1, 0.5],
      [1, -0.5],
      [1, 0.5],
    ],
    half: tall,
  },
  lamp: { title: "Lamp", letter: "H", group: "Basics", pins: two, half: flat, value: 24, words: "bulb light" },
  motor: { title: "Motor", letter: "M", group: "Basics", pins: two, half: flat, value: 12 },
  battery: { title: "Battery", letter: "B", group: "Sources", pins: two, half: flat, value: 9, words: "cell volt" },
  source: {
    title: "DC source",
    letter: "V",
    group: "Sources",
    pins: two,
    half: flat,
    value: 5,
    words: "voltage supply",
  },
  ac: { title: "AC source", letter: "V", group: "Sources", pins: two, half: flat, value: 230, words: "mains sine" },
  current: {
    title: "Current source",
    short: "Current",
    letter: "I",
    group: "Sources",
    pins: two,
    half: flat,
    value: 0.01,
    words: "ampere",
  },
  ground: { title: "Ground", letter: "", group: "Sources", pins: [[0, 0]], half: [0.35, 0.5], words: "earth zero" },
  terminal: { title: "Terminal", letter: "J", group: "Sources", pins: [[0, 0]], half: [0.25, 0.25], words: "port net" },
  switch: { title: "Switch", letter: "S", group: "Switches and meters", pins: two, half: flat },
  fuse: { title: "Fuse", letter: "F", group: "Switches and meters", pins: two, half: flat, value: 1 },
  voltmeter: { title: "Voltmeter", letter: "P", group: "Switches and meters", pins: two, half: flat },
  ammeter: { title: "Ammeter", letter: "P", group: "Switches and meters", pins: two, half: flat },
  diode: { title: "Diode", letter: "D", group: "Semiconductors", pins: two, half: flat },
  led: { title: "LED", letter: "D", group: "Semiconductors", pins: two, half: flat, words: "light" },
  npn: {
    title: "Transistor, NPN",
    short: "NPN",
    letter: "Q",
    group: "Semiconductors",
    pins: legs,
    half: [1, 1],
    words: "bipolar",
  },
  pnp: {
    title: "Transistor, PNP",
    short: "PNP",
    letter: "Q",
    group: "Semiconductors",
    pins: legs,
    half: [1, 1],
    words: "bipolar",
  },
  nmos: { title: "MOSFET", letter: "Q", group: "Semiconductors", pins: legs, half: [1, 1], words: "transistor field" },
  opamp: { title: "Op-amp", letter: "U", group: "Semiconductors", pins: gate, half: tall, words: "amplifier" },
  chip: {
    title: "Chip",
    letter: "U",
    group: "Semiconductors",
    pins: [-1.5, -0.5, 0.5, 1.5].flatMap((y): CadAt[] => [
      [-1.5, y],
      [1.5, y],
    ]),
    half: [1.5, 2],
    words: "ic integrated circuit",
  },
  and: { title: "AND gate", letter: "U", group: "Logic", pins: gate, half: tall },
  or: { title: "OR gate", letter: "U", group: "Logic", pins: gate, half: tall },
  not: { title: "NOT gate", letter: "U", group: "Logic", pins: two, half: flat, words: "inverter" },
  nand: { title: "NAND gate", letter: "U", group: "Logic", pins: gate, half: tall },
  nor: { title: "NOR gate", letter: "U", group: "Logic", pins: gate, half: tall },
  xor: { title: "XOR gate", letter: "U", group: "Logic", pins: gate, half: tall },
};
export const kinds = Object.keys(facts) as SchematicKind[];

/** Where a place of a part lands once it is flipped, turned and moved. */
export function landed({ at, turn = 0, flip }: Pick<SchematicPart, "at" | "turn" | "flip">, [x, y]: CadAt): CadAt {
  const own = flip ? -x : x;
  const [a, b] = { 0: [own, y], 90: [-y, own], 180: [-own, -y], 270: [y, -own] }[turn];
  return [at[0] + a, at[1] + b];
}
export const pinsOf = (part: SchematicPart) => facts[part.kind].pins.map((pin) => landed(part, pin));
export function boxOf(part: SchematicPart): CadBox {
  const [w, h] = facts[part.kind].half;
  const low = part.kind === "ground" ? 0 : -h;
  const [a, b] = [landed(part, [-w, low]), landed(part, [w, h])];
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
}

const simple = new Set<SchematicKind>([
  "resistor", "capacitor", "inductor", "battery", "source", "ac", "current", "lamp",
  "motor", "switch", "diode", "led", "fuse", "voltmeter", "ammeter",
]); // prettier-ignore
const REACH = { resistor: 18, capacitor: 4, inductor: 18, battery: 4, switch: 13, diode: 8, led: 8, fuse: 15 };

const andShape = "M-24-22H-2A22 22 0 0 1-2 22H-24Z";
const orShape = "M-26-22C-19-9-19 9-26 22H-10C6 22 16 12 22 0C16-12 6-22-10-22Z";
const gates = (shape: string, tip: number, bubble: boolean, back = 24) => (
  <>
    <path d={`M-48-24H${-back}M-48 24H${-back}M${tip + (bubble ? 8 : 0)} 0H48`} />
    <path d={`M${-back}-24V-22M${-back} 24V22`} />
    <path d={shape} fill="var(--btn-panel)" />
    {bubble && <circle cx={tip + 4} r="4" fill="var(--btn-panel)" />}
  </>
);

/** The sign of a part, lying around its middle, 48 pixels for each unit. */
export function SchematicSign({
  kind,
  turn = 0,
  flip = false,
  closed = false,
  box = false,
  name,
}: {
  kind: SchematicKind;
  turn?: number;
  flip?: boolean;
  closed?: boolean;
  /** Resistors as a box. */
  box?: boolean;
  name?: string;
}): ReactNode {
  if (simple.has(kind)) {
    const reach = REACH[kind as keyof typeof REACH] ?? 14;
    return (
      <>
        <path d={`M-48 0H${-reach}M${reach} 0H48`} />
        <CircuitSymbol kind={kind as CircuitKind} angle={turn} closed={closed} box={box} mirrored={flip} />
      </>
    );
  }
  switch (kind) {
    case "ground":
      return <path d="M0 0V12M-10 12H10M-6 17H6M-2.5 22H2.5" />;
    case "terminal":
      return <circle r="5" fill="var(--btn-panel)" />;
    case "potentiometer":
      return (
        <>
          <path d="M-48 0H-18M18 0H48M0-48V-13" />
          {box ? (
            <rect x="-18" y="-7" width="36" height="14" rx="1.5" />
          ) : (
            <path d="M-18 0L-15-7L-9 7L-3-7L3 7L9-7L15 7L18 0" />
          )}
          <path d="M-4-19L0-11L4-19" />
        </>
      );
    case "transformer":
      return (
        <>
          <path d="M-48-24H-10A6 6 0 0 1-10-12A6 6 0 0 1-10 0A6 6 0 0 1-10 12A6 6 0 0 1-10 24H-48" />
          <path d="M48-24H10A6 6 0 0 0 10-12A6 6 0 0 0 10 0A6 6 0 0 0 10 12A6 6 0 0 0 10 24H48" />
          <path d="M-2-24V24M2-24V24" />
        </>
      );
    case "npn":
    case "pnp":
      return (
        <>
          <circle cx="-4" r="23" fill="var(--btn-panel)" />
          <path d="M-48 0H-14M-14-7L0-17V-48M-14 7L0 17V48" />
          <path d="M-14-13V13" strokeWidth="3" />
          <path d={kind === "npn" ? "M-1 9.5L0 17L-7.5 15.5" : "M-12-1M-6.5 9L-13 6.5L-10.5 14"} />
        </>
      );
    case "nmos":
      return (
        <>
          <circle cx="-4" r="23" fill="var(--btn-panel)" />
          <path d="M-48 0H-18M-18-11V11M0-48V-11H-12M0 48V11H-12M0 11V0H-12" />
          <path d="M-12-15V-7M-12-4V4M-12 7V15M-7-3.5L-12 0L-7 3.5" />
        </>
      );
    case "opamp":
      return (
        <>
          <path d="M-48-24H-28M-48 24H-28M30 0H48" />
          <path d="M-28-36L30 0L-28 36Z" fill="var(--btn-panel)" />
          <path d="M-23-22H-16M-23 22H-16M-19.5 18.5V25.5" />
        </>
      );
    case "chip":
      return (
        <>
          <path d={[-72, -24, 24, 72].map((y) => `M-72 ${y}H-46M46 ${y}H72`).join("")} />
          <rect x="-46" y="-94" width="92" height="188" rx="3" fill="var(--btn-panel)" />
          <path d="M-8-94A8 8 0 0 0 8-94" />
        </>
      );
    case "and":
      return gates(andShape, 20, false);
    case "nand":
      return gates(andShape, 20, true);
    case "or":
      return gates(orShape, 22, false, 21);
    case "nor":
      return gates(orShape, 22, true, 21);
    case "xor":
      return (
        <>
          {gates(orShape, 22, false, 26)}
          <path d="M-32-22C-25-9-25 9-32 22" />
        </>
      );
    case "not":
      return (
        <>
          <path d="M-48 0H-20M28 0H48" />
          <path d="M-20-20L20 0L-20 20Z" fill="var(--btn-panel)" />
          <circle cx="24" r="4" fill="var(--btn-panel)" />
        </>
      );
  }
  return name;
}

export const unitOf = (kind: SchematicKind) => (kind === "potentiometer" ? "Ω" : circuitUnits[kind as CircuitKind]);
export const valueOf = ({ kind, value }: SchematicPart) =>
  value === undefined || facts[kind].value === undefined ? undefined : writeQuantity(value, unitOf(kind));

/** Takes out corners that are none, and places that come twice. */
export function tidy(points: readonly CadAt[]): CadAt[] {
  const out: CadAt[] = [];
  for (const at of points) {
    const [a, b] = [out[out.length - 2], out[out.length - 1]];
    if (b && b[0] === at[0] && b[1] === at[1]) continue;
    if (a && b && ((a[0] === b[0] && b[0] === at[0]) || (a[1] === b[1] && b[1] === at[1]))) out.pop();
    out.push(at);
  }
  return out;
}
/** Goes from one place to another with a corner, the long way first. */
export const elbow = (from: CadAt, to: CadAt): CadAt[] =>
  from[0] === to[0] || from[1] === to[1]
    ? [to]
    : Math.abs(to[0] - from[0]) >= Math.abs(to[1] - from[1])
      ? [[to[0], from[1]], to]
      : [[from[0], to[1]], to];
export const sameAt = (a: CadAt, b: CadAt) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
/** Whether a place is on a wire. */
export const onWire = (points: readonly CadAt[], [x, y]: CadAt) =>
  points.slice(1).some((b, index) => {
    const a = points[index];
    const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    const inside = (from: number, to: number, at: number) =>
      at >= Math.min(from, to) - 1e-6 && at <= Math.max(from, to) + 1e-6;
    return Math.abs(cross) < 1e-6 && inside(a[0], b[0], x) && inside(a[1], b[1], y);
  });
/** Moves one end of a wire, and keeps the rest of it straight. */
export function stretch(points: readonly CadAt[], last: boolean, to: CadAt): CadAt[] {
  const own = last ? [...points].reverse() : [...points];
  const [from, next, ...rest] = own;
  const lying = from[1] === next[1];
  let out: CadAt[];
  if (rest.length) out = [to, lying ? [next[0], to[1]] : [to[0], next[1]], ...rest];
  else if (from[0] !== next[0] && from[1] !== next[1]) out = [to, next];
  else if (lying ? to[1] === next[1] : to[0] === next[0]) out = [to, next];
  else {
    const half = lying ? Math.round(to[0] + next[0]) / 2 : Math.round(to[1] + next[1]) / 2;
    out = lying ? [to, [half, to[1]], [half, next[1]], next] : [to, [to[0], half], [next[0], half], next];
  }
  out = tidy(out);
  return last ? out.reverse() : out;
}

/** Where three or more meet, so they need a dot. */
export function joints(parts: readonly SchematicPart[], wires: readonly SchematicWire[]) {
  const ends = [...parts.flatMap(pinsOf), ...wires.flatMap(({ points }) => [points[0], points[points.length - 1]])];
  const count = new Map<string, { at: CadAt; many: number }>();
  for (const at of ends) {
    const key = at.join();
    count.set(key, { at, many: (count.get(key)?.many ?? 0) + 1 });
  }
  return [...count.values()].filter(({ at, many }) => {
    // One that ends on the middle of another joins it. That one goes on both ways.
    const through = wires.filter(
      ({ points }) => !sameAt(points[0], at) && !sameAt(points[points.length - 1], at) && onWire(points, at),
    ).length;
    return many + through * 2 > 2;
  });
}

export function boundsOf({ parts = [], wires = [], notes = [] }: Schematic): CadBox | null {
  const boxes = [
    ...parts.map(boxOf),
    ...wires.flatMap(({ points }) => points.map(([x, y]): CadBox => [x, y, x, y])),
    ...notes.map(({ at: [x, y], text }): CadBox => [x, y - 0.4, x + text.length * 0.16, y]),
  ];
  if (!boxes.length) return null;
  return [
    Math.min(...boxes.map(([left]) => left)),
    Math.min(...boxes.map(([, top]) => top)),
    Math.max(...boxes.map(([, , right]) => right)),
    Math.max(...boxes.map(([, , , bottom]) => bottom)),
  ];
}
