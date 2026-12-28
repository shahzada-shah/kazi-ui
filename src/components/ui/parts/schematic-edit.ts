import type { CadAt, CadBox } from "./cad-view";
import {
  boxOf,
  facts,
  pinsOf,
  sameAt,
  stretch,
  tidy,
  type Schematic,
  type SchematicKind,
  type SchematicNote,
  type SchematicPart,
  type SchematicWire,
} from "./schematic-parts";

export type Drawn = {
  parts: readonly SchematicPart[];
  wires: readonly SchematicWire[];
  notes: readonly SchematicNote[];
};
export type Ids = ReadonlySet<string>;
export const whole = ({ parts = [], wires = [], notes = [] }: Schematic): Drawn => ({ parts, wires, notes });

/** What someone does to a part or a place: a move, a turn or a mirror. */
type Change = { part: (part: SchematicPart) => SchematicPart; at: (at: CadAt) => CadAt };

/** Changes what is picked. A wire that hangs on it follows. */
function change(all: Drawn, ids: Ids, { part, at }: Change): Drawn {
  const goes: { from: CadAt; to: CadAt }[] = [];
  const parts = all.parts.map((each) => {
    if (!ids.has(each.id)) return each;
    const next = part(each);
    const to = pinsOf(next);
    pinsOf(each).forEach((from, index) => goes.push({ from, to: to[index] }));
    return next;
  });
  const wires = all.wires.flatMap((wire) => {
    if (ids.has(wire.id)) return [{ ...wire, points: wire.points.map(at) }];
    const { points } = wire;
    const [first, last] = [points[0], points[points.length - 1]];
    const a = goes.find(({ from }) => sameAt(from, first));
    const b = goes.find(({ from }) => sameAt(from, last));
    if (!a && !b) return [wire];
    const by = (go: typeof a) => go && [go.to[0] - go.from[0], go.to[1] - go.from[1]];
    const [da, db] = [by(a), by(b)];
    let next: CadAt[];
    if (da && db && sameAt(da as unknown as CadAt, db as unknown as CadAt))
      next = points.map(([x, y]) => [x + da[0], y + da[1]]);
    else {
      next = a ? stretch(points, false, a.to) : [...points];
      if (b && next.length > 1) next = stretch(next, true, b.to);
    }
    next = tidy(next);
    return next.length > 1 ? [{ ...wire, points: next }] : [];
  });
  return { parts, wires, notes: all.notes.map((note) => (ids.has(note.id) ? { ...note, at: at(note.at) } : note)) };
}
export const shift = (all: Drawn, ids: Ids, dx: number, dy: number) => {
  const at = ([x, y]: CadAt): CadAt => [x + dx, y + dy];
  return change(all, ids, { at, part: (part) => ({ ...part, at: at(part.at) }) });
};

/** The box around what is picked. */
export function around(all: Drawn, ids: Ids): CadBox | null {
  const boxes = [
    ...all.parts.filter(({ id }) => ids.has(id)).map(boxOf),
    ...all.wires.filter(({ id }) => ids.has(id)).map(({ points }) => boxAround(points)),
    ...all.notes.filter(({ id }) => ids.has(id)).map(noteBox),
  ];
  if (!boxes.length) return null;
  return boxAround(boxes.flatMap(([l, t, r, b]): CadAt[] => [[l, t], [r, b]])); // prettier-ignore
}
export const boxAround = (points: readonly CadAt[]): CadBox => [
  Math.min(...points.map(([x]) => x)),
  Math.min(...points.map(([, y]) => y)),
  Math.max(...points.map(([x]) => x)),
  Math.max(...points.map(([, y]) => y)),
];
export const noteBox = ({ at: [x, y], text }: SchematicNote): CadBox => [
  x,
  y - 0.32,
  x + Math.max(0.4, text.length * 0.155),
  y + 0.1,
];
const middle = (all: Drawn, ids: Ids): CadAt | null => {
  const own = all.parts.filter(({ id }) => ids.has(id));
  if (own.length === 1 && ids.size === 1) return own[0].at;
  const box = around(all, ids);
  return box && [Math.round(box[0] + box[2]) / 2, Math.round(box[1] + box[3]) / 2];
};
export function rotate(all: Drawn, ids: Ids) {
  const c = middle(all, ids);
  if (!c) return all;
  const at = ([x, y]: CadAt): CadAt => [c[0] - (y - c[1]), c[1] + (x - c[0])];
  return change(all, ids, {
    at,
    part: (part) => ({ ...part, at: at(part.at), turn: (((part.turn ?? 0) + 90) % 360) as SchematicPart["turn"] }),
  });
}
export function mirror(all: Drawn, ids: Ids) {
  const c = middle(all, ids);
  if (!c) return all;
  const at = ([x, y]: CadAt): CadAt => [2 * c[0] - x, y];
  return change(all, ids, {
    at,
    part: (part) => ({
      ...part,
      at: at(part.at),
      flip: !part.flip,
      turn: ((360 - (part.turn ?? 0)) % 360) as SchematicPart["turn"],
    }),
  });
}
export const without = (all: Drawn, ids: Ids): Drawn => ({
  parts: all.parts.filter(({ id }) => !ids.has(id)),
  wires: all.wires.filter(({ id }) => !ids.has(id)),
  notes: all.notes.filter(({ id }) => !ids.has(id)),
});
export const only = (all: Drawn, ids: Ids) =>
  without(all, new Set([...all.parts, ...all.wires, ...all.notes].map(({ id }) => id).filter((id) => !ids.has(id))));

/** An id nothing has yet. */
export function fresh(all: Drawn, start: string) {
  const used = new Set([...all.parts, ...all.wires, ...all.notes].map(({ id }) => id));
  let count = 1;
  while (used.has(`${start}${count}`)) count++;
  return `${start}${count}`;
}
/** The next free name, such as `R3`. */
export function nextName(parts: readonly SchematicPart[], kind: SchematicKind) {
  const { letter } = facts[kind];
  if (!letter) return undefined;
  const numbers = parts.map(({ name }) => {
    const found = new RegExp(`^${letter}(\\d+)$`).exec(name ?? "");
    return found ? Number(found[1]) : 0;
  });
  return `${letter}${Math.max(0, ...numbers) + 1}`;
}
/** Adds a copy of what is given, with names of its own. */
export function addCopy(all: Drawn, copy: Drawn, dx: number, dy: number) {
  const next = { parts: [...all.parts], wires: [...all.wires], notes: [...all.notes] };
  const ids = new Set<string>();
  const to = ([x, y]: CadAt): CadAt => [x + dx, y + dy];
  const id = (start: string) => {
    const own = fresh(next, start);
    ids.add(own);
    return own;
  };
  for (const part of copy.parts)
    next.parts.push({ ...part, id: id("p"), at: to(part.at), name: part.name && nextName(next.parts, part.kind) });
  for (const wire of copy.wires) next.wires.push({ ...wire, id: id("w"), points: wire.points.map(to) });
  for (const note of copy.notes) next.notes.push({ ...note, id: id("n"), at: to(note.at) });
  return { next, ids };
}
/** What is in a box, or also what it touches. */
export function within(all: Drawn, [left, top, right, bottom]: CadBox, touching: boolean) {
  const fits = ([l, t, r, b]: CadBox) =>
    touching ? l <= right && r >= left && t <= bottom && b >= top : l >= left && r <= right && t >= top && b <= bottom;
  return [
    ...all.parts.filter((part) => fits(boxOf(part))),
    ...all.wires.filter(({ points }) =>
      touching ? points.slice(1).some((at, index) => fits(boxAround([points[index], at]))) : fits(boxAround(points)),
    ),
    ...all.notes.filter((note) => fits(noteBox(note))),
  ].map(({ id }) => id);
}
