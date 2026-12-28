"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { scaleOf } from "@/lib/scale";
import { EngineeringInput } from "../engineering-input";
import { Input } from "../input";
import { Switch } from "../switch";
import { Tooltip } from "../tooltip";
import { fact, line, lineInside, useStill } from "./button-parts";
import {
  CadSurface,
  CadZoom,
  Glyph,
  near,
  nearText,
  UNIT,
  useCadView,
  type Cad,
  type CadAt,
  type CadBox,
  type CadCursor,
  type CadSnap,
} from "./cad-view";
import { dress, panel } from "./dress";
import {
  boundsOf,
  boxOf,
  elbow,
  facts,
  joints,
  kinds,
  onWire,
  pinsOf,
  sameAt,
  SchematicSign,
  tidy,
  unitOf,
  valueOf,
  type Schematic,
  type SchematicGroup,
  type SchematicKind,
  type SchematicNote,
  type SchematicPart,
} from "./schematic-parts";
import {
  addCopy,
  around,
  fresh,
  mirror,
  nextName,
  noteBox,
  only,
  rotate,
  shift,
  whole,
  within,
  without,
  type Drawn,
  type Ids,
} from "./schematic-edit";
import { CloseIcon, CopyIcon, SearchIcon, TrashIcon } from "./signs";

export type SchematicTool = "select" | "wire" | "note" | "hand";
export type SchematicBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The drawing, when you keep it yourself. */
    value?: Schematic;
    /** The drawing at the start. */
    defaultValue?: Schematic;
    /** Runs on every change, with the whole drawing. */
    onValueChange?: (value: Schematic) => void;
    /** What it is, for screen readers. */
    label?: string;
    /** The symbols people can place. All of them, unless you pick. */
    kinds?: readonly SchematicKind[];
    /** Resistors as a box, or as a zigzag. */
    symbols?: "box" | "zigzag";
    /** How tall the drawing is, in pixels. */
    height?: number;
    /** What things snap to, in cells of the grid. */
    step?: 0.5 | 1;
    /** Shows rulers along the edges. */
    rulers?: boolean;
    /** It can be looked at, but not changed. */
    readOnly?: boolean;
  };

/** Everything someone can do with the drawing. The panels around it use the same. */
export type Desk = {
  all: Drawn;
  picked: Ids;
  tool: SchematicTool;
  placing: SchematicKind | null;
  wiring: readonly CadAt[];
  cad: Cad;
  can: { undo: boolean; redo: boolean };
  commit: (next: Drawn) => void;
  pick: (ids: Iterable<string>) => void;
  use: (tool: SchematicTool) => void;
  place: (kind: SchematicKind | null) => void;
  /** Does what a press at this place would. */
  press: (at: CadAt) => void;
  put: (kind: SchematicKind, at: CadAt, value?: number) => void;
  stop: () => boolean;
  finish: () => void;
  undo: () => void;
  redo: () => void;
  turn: () => void;
  flip: () => void;
  remove: () => void;
  copy: () => void;
  move: (dx: number, dy: number) => void;
  edit: (id: string, change: Partial<SchematicPart> & Partial<SchematicNote>) => void;
  focus: () => void;
  /** The element it is drawn in. */
  surface: () => HTMLElement | null;
};
export type SchematicExtras = {
  /** Layers someone cannot touch, or cannot see. */
  locked?: Ids;
  unseen?: Ids;
  /** The layer of what does not name one. */
  base?: string;
  /** The layer new things go to. */
  layer?: string;
  /** Classes for what is on a layer. */
  tint?: (layer: string | undefined) => string | undefined;
  /** What the first look fits to. */
  frame?: CadBox;
  /** Drawn under the drawing. */
  under?: ReactNode;
  /** Drawn over a part, in the place of the part. */
  live?: {
    says: (part: SchematicPart) => string | undefined;
    lit: (part: SchematicPart) => number;
    flow: ReactNode;
    /** A press while it runs. */
    press: (part: SchematicPart, desk: Desk) => void;
  };
  /** At the end of the bar on top. */
  actions?: (desk: Desk) => ReactNode;
  /** Under what is picked. */
  side?: (desk: Desk) => ReactNode;
  /** More about one part. */
  detail?: (desk: Desk, item: { id: string; layer?: string }) => ReactNode;
  /** Under the drawing. */
  bottom?: (desk: Desk) => ReactNode;
};

const EMPTY: Schematic = {};
const NOBODY: Ids = new Set();
const none: readonly CadSnap[] = [];
const quiet = cn(
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-[min(0.5rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-text) disabled:pointer-events-none disabled:opacity-35 aria-pressed:bg-(--btn-text) aria-pressed:text-(--btn-panel)",
  line,
);

export function Tool({
  name,
  keys,
  looks,
  children,
  ...props
}: ComponentProps<"button"> & { name: string; keys?: string; looks: Look }) {
  return (
    <Tooltip {...looks} text={name} keys={keys} side="bottom">
      <button type="button" aria-label={name} className={quiet} {...props}>
        {children}
      </button>
    </Tooltip>
  );
}
const Rule = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-(--btn-line)" />;

function Preview({ kind, box, className }: { kind: SchematicKind; box: boolean; className?: string }) {
  const [w, h] = facts[kind].half;
  const [wide, tall] = [Math.max(w, 1) * UNIT + 3, Math.max(h, 0.6) * UNIT + 3];
  const lift = kind === "ground" ? 12 : 0;
  return (
    <svg
      aria-hidden
      viewBox={`${-wide} ${-tall + lift} ${wide * 2} ${tall * 2}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block", className)}
    >
      <SchematicSign kind={kind} box={box} />
    </svg>
  );
}

export function SchematicBase({
  value,
  defaultValue = EMPTY,
  onValueChange,
  label = "Schematic",
  kinds: offered = kinds,
  symbols = "zigzag",
  height = 520,
  step = 0.5,
  rulers = true,
  readOnly = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  locked = NOBODY,
  unseen = NOBODY,
  base,
  layer,
  tint,
  frame,
  under,
  live,
  actions,
  side,
  detail,
  bottom,
  ...props
}: SchematicBaseProps & SchematicExtras) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [kept, setKept] = useState(defaultValue);
  const given = whole(value ?? kept);
  const [draft, setDraft] = useState<Drawn | null>(null);
  const [past, setPast] = useState<readonly Drawn[]>([]);
  const [future, setFuture] = useState<readonly Drawn[]>([]);
  const [chosen, setChosen] = useState<Ids>(NOBODY);
  const [tool, setTool] = useState<SchematicTool>(readOnly ? "hand" : "select");
  const [ghost, setGhost] = useState<Pick<SchematicPart, "kind" | "turn" | "flip"> | null>(null);
  const [wiring, setWiring] = useState<readonly CadAt[]>([]);
  const [box, setBox] = useState<{ from: CadAt; to: CadAt } | null>(null);
  const [cursor, setCursor] = useState<CadCursor | null>(null);
  const [dragging, setDragging] = useState<{ kind: SchematicKind; at: CadAt } | null>(null);
  const [query, setQuery] = useState("");
  const [snapping, setSnapping] = useState(true);
  const [lined, setLined] = useState(true);
  const [said, setSaid] = useState("");
  const surface = useRef<HTMLDivElement | null>(null);
  const board = useRef<Drawn | null>(null);
  /** A press that carried a symbol is not a click on it. */
  const carried = useRef(false);

  const outer = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState<boolean | null>(null);
  const loosen = useRef(() => {});
  useEffect(() => {
    // On an iPhone only a video can fill the screen, so there the button is left out.
    if (!document.fullscreenEnabled) return;
    const read = () => {
      setFull(document.fullscreenElement === outer.current);
      loosen.current();
    };
    read();
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, []);

  const all = draft ?? given;
  const seen = (each: { layer?: string }) => !unseen.has(each.layer ?? base ?? "");
  const free = (each: { layer?: string }) => seen(each) && !locked.has(each.layer ?? base ?? "");
  const every = [...all.parts, ...all.wires, ...all.notes];
  const picked: Ids = new Set(every.filter((each) => chosen.has(each.id) && free(each)).map(({ id }) => id));
  const shown = { parts: all.parts.filter(seen), wires: all.wires.filter(seen), notes: all.notes.filter(seen) };
  const cad = useCadView({ bounds: frame ?? boundsOf(given) ?? [0, 0, 14, 8], height, still, rulers });

  useEffect(() => {
    loosen.current = cad.loose;
  });

  const pins = shown.parts.flatMap(pinsOf);
  const ends = shown.wires.flatMap(({ points }) => [points[0], points[points.length - 1]]);
  const loose = (at: CadAt, own: readonly CadAt[]) =>
    own.filter((each) => sameAt(each, at)).length < 2 && !shown.wires.some(({ points }) => onWire(points, at));
  const open = [
    ...pins.filter((at) => loose(at, pins)),
    ...ends.filter(
      (at) =>
        !pins.some((pin) => sameAt(pin, at)) &&
        ends.filter((each) => sameAt(each, at)).length < 2 &&
        shown.wires.filter(({ points }) => onWire(points, at)).length < 2,
    ),
  ];
  const wires = tool === "wire" && !ghost;
  const snaps: readonly CadSnap[] =
    !snapping ||
    draft ||
    box ||
    readOnly ||
    tool === "hand" ||
    tool === "note" ||
    (ghost && ghost.kind !== "ground" && ghost.kind !== "terminal")
      ? none
      : [
          ...[...pins, ...ends].map((at) => ({ at, kind: "end" as const })),
          ...(wires || ghost
            ? shown.wires.flatMap(({ points }) =>
                points.slice(1).map(([x, y], index) => ({
                  at: [near((x + points[index][0]) / 2, 0.5), near((y + points[index][1]) / 2, 0.5)] as const,
                  kind: "middle" as const,
                })),
              )
            : []),
        ];

  const send = (next: Drawn) => {
    setKept(next);
    onValueChange?.(next);
  };
  const commit = (next: Drawn) => {
    if (readOnly || next === given) return;
    cad.hold();
    setPast((old) => [...old.slice(-99), given]);
    setFuture([]);
    send(next);
  };
  const pick = (ids: Iterable<string>) => {
    const next = new Set(ids);
    setChosen(next);
    const names = every.filter(({ id }) => next.has(id)).map((each) => spell(each));
    setSaid(names.length === 0 ? "" : names.length === 1 ? `${names[0]} selected` : `${names.length} selected`);
  };
  const spell = (each: (typeof every)[number]) =>
    "kind" in each
      ? [each.name, facts[each.kind].title, valueOf(each)].filter(Boolean).join(", ")
      : "points" in each
        ? "Wire"
        : `Note, ${each.text}`;
  const pickUp = (next: SchematicTool) => {
    setTool(next);
    setGhost(null);
    setWiring([]);
  };
  const place = (kind: SchematicKind | null) => {
    pickUp("select");
    if (kind) {
      setGhost({ kind });
      pick([]);
    }
  };
  const put = (kind: SchematicKind, at: CadAt, amount?: number) => {
    const id = fresh(given, "p");
    const name = nextName(given.parts, kind);
    const part: SchematicPart = {
      id,
      kind,
      at,
      ...(ghost?.kind === kind && { turn: ghost.turn, flip: ghost.flip }),
      ...(name && { name }),
      ...(facts[kind].value !== undefined && { value: amount ?? facts[kind].value }),
      ...(layer && { layer }),
    };
    commit({ ...given, parts: [...given.parts, part] });
    setSaid(`${[name, facts[kind].title].filter(Boolean).join(", ")} placed`);
    return id;
  };
  const finish = (points = wiring) => {
    const next = tidy(points);
    setWiring([]);
    if (next.length < 2) return;
    commit({ ...given, wires: [...given.wires, { id: fresh(given, "w"), points: next, ...(layer && { layer }) }] });
    setSaid("Wire drawn");
  };
  const route = (to: CadAt): readonly CadAt[] => {
    const from = wiring[wiring.length - 1];
    return !from ? [to] : [...wiring, ...(lined ? elbow(from, to) : [to])];
  };
  const wireTo = (at: CadAt) => {
    const next = route(at);
    const lands = pins.some((pin) => sameAt(pin, at)) || shown.wires.some(({ points }) => onWire(points, at)) || false;
    const again = wiring.length > 0 && sameAt(wiring[wiring.length - 1], at);
    if (wiring.length && (lands || again)) finish(again ? wiring : next);
    else setWiring(next);
  };
  const note = (at: CadAt) => {
    const id = fresh(given, "n");
    commit({ ...given, notes: [...given.notes, { id, at, text: "Note", ...(layer && { layer }) }] });
    pickUp("select");
    pick([id]);
  };
  const stop = () => {
    if (wiring.length) setWiring([]);
    else if (ghost) setGhost(null);
    else if (picked.size) pick([]);
    else if (tool !== "select" && !readOnly) pickUp("select");
    else return false;
    return true;
  };
  const step1 = (from: readonly Drawn[], to: typeof setPast, back: typeof setPast) => {
    const last = from[from.length - 1];
    if (!last) return;
    cad.hold();
    back(from.slice(0, -1));
    to((old) => [...old, given]);
    send(last);
  };
  const some = picked.size > 0 && !readOnly;
  const desk: Desk = {
    all: given,
    picked,
    tool,
    placing: ghost?.kind ?? null,
    wiring,
    cad,
    can: { undo: past.length > 0, redo: future.length > 0 },
    commit,
    pick,
    use: pickUp,
    place,
    press: (at) => (ghost ? put(ghost.kind, at) : tool === "note" ? note(at) : wires ? wireTo(at) : undefined),
    put,
    stop,
    finish: () => finish(),
    undo: () => step1(past, setFuture, setPast),
    redo: () => step1(future, setPast, setFuture),
    turn: () =>
      ghost
        ? setGhost({ ...ghost, turn: (((ghost.turn ?? 0) + 90) % 360) as SchematicPart["turn"] })
        : some && commit(rotate(given, picked)),
    flip: () => (ghost ? setGhost({ ...ghost, flip: !ghost.flip }) : some && commit(mirror(given, picked))),
    remove: () => {
      if (!some) return;
      commit(without(given, picked));
      setSaid(`${picked.size} deleted`);
      setChosen(NOBODY);
    },
    copy: () => {
      if (!some) return;
      const { next, ids } = addCopy(given, only(given, picked), 1, 1);
      commit(next);
      setChosen(ids);
    },
    move: (dx, dy) => some && commit(shift(given, picked, dx, dy)),
    edit: (id, change) => {
      const swap = <Item extends { id: string }>(list: readonly Item[]) =>
        list.map((each) => (each.id === id ? { ...each, ...change } : each));
      commit({ parts: swap(given.parts), wires: swap(given.wires), notes: swap(given.notes) });
    },
    focus: () => surface.current?.focus({ preventScroll: true }),
    surface: () => surface.current,
  };

  const keys = (event: KeyboardEvent<HTMLElement>, now: CadCursor | null): boolean => {
    const key = event.key.toLowerCase();
    if (event.key === "Escape") return stop();
    if (readOnly) return false;
    if (event.metaKey || event.ctrlKey) {
      if (key === "z") (event.shiftKey ? desk.redo : desk.undo)();
      else if (key === "y") desk.redo();
      else if (key === "a") pick(every.filter(free).map(({ id }) => id));
      else if (key === "d") desk.copy();
      else if (key === "c" && picked.size) board.current = only(given, picked);
      else if (key === "x" && picked.size) {
        board.current = only(given, picked);
        desk.remove();
      } else if (key === "v" && board.current) {
        const own = around(
          board.current,
          new Set([...board.current.parts, ...board.current.wires, ...board.current.notes].map(({ id }) => id)),
        );
        const to = now?.at ?? [0, 0];
        const by =
          now && own ? [near(to[0] - (own[0] + own[2]) / 2, step), near(to[1] - (own[1] + own[3]) / 2, step)] : [1, 1];
        const { next, ids } = addCopy(given, board.current, by[0], by[1]);
        commit(next);
        setChosen(ids);
      } else return false;
      return true;
    }
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (way && some && !ghost && tool === "select") {
      const by = event.shiftKey ? 2 : step;
      desk.move(way[0] * by, way[1] * by);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      if (wiring.length) setWiring(wiring.slice(0, -1));
      else desk.remove();
    } else if (key === "r") desk.turn();
    else if (key === "x") desk.flip();
    else if (key === "w") pickUp("wire");
    else if (key === "v") pickUp("select");
    else if (key === "h") pickUp("hand");
    else if (key === "t") pickUp("note");
    else return false;
    return true;
  };

  const own = (target: Element | null) => target?.closest("[data-cad]")?.getAttribute("data-cad") ?? null;
  const down = (now: CadCursor, event: PointerEvent<HTMLElement>) => {
    if (readOnly || tool === "hand" || live) return undefined;
    if (ghost || tool !== "select") return { move: () => {}, end: () => {} };
    const id = own(event.target as Element);
    const item = every.find((each) => each.id === id);
    if (item && free(item)) {
      const ids: Ids = picked.has(item.id) ? picked : new Set([item.id]);
      let next: Drawn | null = null;
      return {
        move: (to: CadCursor) => {
          cad.hold();
          if (ids !== picked) setChosen(ids);
          const [dx, dy] = [near(to.raw[0] - now.raw[0], step), near(to.raw[1] - now.raw[1], step)];
          next = dx || dy ? shift(given, ids, dx, dy) : null;
          setDraft(next ?? given);
        },
        end: () => {
          setDraft(null);
          if (next) commit(next);
        },
      };
    }
    let last: CadAt | null = null;
    const start = now.raw;
    return {
      move: (to: CadCursor) => {
        last = to.raw;
        setBox({ from: start, to: last });
      },
      end: (moved: boolean) => {
        setBox(null);
        if (!moved || !last) return;
        const found = within(shown, sides(start, last), last[0] < start[0]);
        const loose = new Set(every.filter(free).map((each) => each.id));
        pick([...(event.shiftKey ? picked : []), ...found.filter((each) => loose.has(each))]);
      },
    };
  };
  const tap = (now: CadCursor, target: Element | null, more: boolean, twice: boolean) => {
    const id = own(target);
    const item = every.find((each) => each.id === id);
    if (live) return item && "kind" in item ? live.press(item, desk) : undefined;
    if (readOnly || tool === "hand") return;
    if (ghost) return void put(ghost.kind, now.at);
    if (tool === "note") return note(now.at);
    if (tool === "wire") return twice && wiring.length ? finish() : wireTo(now.at);
    // A press on the end of something starts a wire there.
    if (now.snap?.kind === "end" && !more && !twice) {
      pickUp("wire");
      return setWiring([now.at]);
    }
    if (!item || !free(item)) return more ? undefined : pick([]);
    pick(
      !more ? [item.id] : picked.has(item.id) ? [...picked].filter((each) => each !== item.id) : [...picked, item.id],
    );
  };

  /** Follows a symbol from the list onto the drawing. A press alone picks it up. */
  const carry = (kind: SchematicKind) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    const at = (now: globalThis.PointerEvent): CadAt | null => {
      const area = surface.current?.getBoundingClientRect();
      if (
        !area ||
        now.clientX < area.left ||
        now.clientX > area.right ||
        now.clientY < area.top ||
        now.clientY > area.bottom
      )
        return null;
      const scale = scaleOf(surface.current!);
      const [x, y] = cad.toWorld((now.clientX - area.left) / scale, (now.clientY - area.top) / scale);
      return [near(x, step), near(y, step)];
    };
    let last: CadAt | null = null;
    carried.current = false;
    pull(event, {
      move: (x, y, now) => {
        if (Math.hypot(x, y) > 6) carried.current = true;
        if (!carried.current) return;
        last = at(now);
        setDragging(last && { kind, at: last });
      },
      end: (_x, _y, done) => {
        setDragging(null);
        if (!done || !last) return;
        setGhost(null);
        const id = put(kind, last);
        setTool("select");
        setChosen(new Set([id]));
        desk.focus();
      },
    });
  };

  const words = query.trim().toLowerCase();
  const found = offered.filter((kind) =>
    `${facts[kind].title} ${facts[kind].words ?? ""} ${facts[kind].group}`.toLowerCase().includes(words),
  );
  const groups = [...new Set(found.map((kind) => facts[kind].group))] as SchematicGroup[];
  const one = picked.size === 1 ? every.find(({ id }) => picked.has(id)) : undefined;
  const hint = live
    ? "Press a switch to open or close it"
    : readOnly
      ? "Drag to move around, scroll to zoom"
      : ghost
        ? `Click to place the ${facts[ghost.kind].title.toLowerCase().replace(/^(led|ac|dc|and|or|not|nand|nor|xor)\b/, (each) => each.toUpperCase())}. R turns it, Esc puts it away`
        : tool === "wire"
          ? wiring.length
            ? "Click for a corner, or on a pin to finish"
            : "Click where the wire starts"
          : tool === "note"
            ? "Click where the note goes"
            : tool === "hand"
              ? "Drag to move around, scroll to zoom"
              : picked.size
                ? "Drag to move, R to turn, X to mirror, Delete to remove"
                : "Drag a symbol in, or click a pin to start a wire";

  const drawPart = (part: SchematicPart, faint = false) => {
    const { at, turn = 0, flip = false, kind, name } = part;
    const [left, top, right, bottom] = boxOf(part).map((each, index) => (each - at[index % 2]) * UNIT);
    const beside =
      kind !== "terminal" &&
      kind !== "ground" &&
      (turn % 180 !== 0) !== (kind === "npn" || kind === "pnp" || kind === "nmos");
    const amount = live?.says(part) ?? valueOf(part);
    const lines = [name, amount].filter(Boolean);
    const glow = live?.lit(part) ?? 0;
    return (
      <g
        key={part.id}
        data-cad={faint ? undefined : part.id}
        transform={`translate(${at[0] * UNIT} ${at[1] * UNIT})`}
        opacity={faint ? 0.55 : undefined}
        className={cn(
          tint?.(part.layer ?? base),
          live && kind === "switch" ? "cursor-pointer" : !live && !readOnly && tool === "select" && "cursor-move",
        )}
      >
        <rect x={left} y={top} width={right - left} height={bottom - top} fill="transparent" stroke="none" />
        <g transform={`rotate(${turn})${flip ? " scale(-1 1)" : ""}`}>
          {glow > 0 &&
            (kind === "led" ? (
              <path d="M-8-8.5L8 0L-8 8.5Z" fill="currentColor" stroke="none" opacity={glow} />
            ) : (
              <circle r="14" fill="currentColor" stroke="none" opacity={glow * 0.4} />
            ))}
          <SchematicSign kind={kind} turn={turn} flip={flip} closed={part.closed} box={symbols === "box"} />
        </g>
        {lines.map((each, index) => (
          <text
            key={index}
            x={beside ? Math.min(right, 24) + 6 : 0}
            y={beside ? 4 + (index - (lines.length - 1) / 2) * 15 : top - 5 - (lines.length - 1 - index) * 14}
            textAnchor={beside ? "start" : "middle"}
            fontSize="12"
            stroke="none"
            className={cn(
              "pointer-events-none tabular-nums",
              index === 0 && name ? "fill-current font-medium" : "fill-(--btn-hue-5)",
            )}
          >
            {each}
          </text>
        ))}
      </g>
    );
  };
  const px = UNIT * cad.view.k;
  const path = (points: readonly CadAt[]) => `M${points.map(([x, y]) => `${x * UNIT} ${y * UNIT}`).join("L")}`;
  /** Small squares keep their size however far away the drawing is. */
  const grips = (points: readonly CadAt[]) =>
    points
      .map(([x, y]) => {
        const size = (3.5 / px) * UNIT;
        return `M${x * UNIT - size} ${y * UNIT - size}h${size * 2}v${size * 2}h${-size * 2}Z`;
      })
      .join("");
  const edges = around(all, picked);

  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "@container w-full min-w-0 overflow-clip text-start text-sm",
        full && "flex h-dvh flex-col rounded-none!",
      )}
      ref={outer}
    >
      <div
        role="toolbar"
        aria-label="Drawing tools"
        className="flex items-center gap-0.5 overflow-x-auto border-b border-(--btn-line) p-1.5 [scrollbar-width:none]"
      >
        {!readOnly && (
          <>
            <Tool
              looks={looks}
              name="Select"
              keys="V"
              aria-pressed={tool === "select" && !ghost}
              onClick={() => pickUp("select")}
            >
              <Glyph d="M5 3.5L15.5 9L10.75 10.75L9 15.5Z" />
            </Tool>
            <Tool looks={looks} name="Wire" keys="W" aria-pressed={tool === "wire"} onClick={() => pickUp("wire")}>
              <Glyph d="M5 15.5H10V4.5H15M5 15.5m-1.75 0a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0M15 4.5m-1.75 0a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0" />
            </Tool>
            <Tool looks={looks} name="Note" keys="T" aria-pressed={tool === "note"} onClick={() => pickUp("note")}>
              <Glyph d="M4.5 6V4.5H15.5V6M10 4.5V15.5M8 15.5H12" />
            </Tool>
          </>
        )}
        <Tool looks={looks} name="Move around" keys="H" aria-pressed={tool === "hand"} onClick={() => pickUp("hand")}>
          <Glyph d="M10 3V17M3 10H17M8 5L10 3L12 5M8 15L10 17L12 15M5 8L3 10L5 12M15 8L17 10L15 12" />
        </Tool>
        {!readOnly && (
          <>
            <Rule />
            <Tool looks={looks} name="Undo" keys="⌘Z" disabled={!past.length} onClick={desk.undo}>
              <Glyph d="M4 8H12.5A3.75 3.75 0 0 1 12.5 15.5H8M7 4.75L3.75 8L7 11.25" />
            </Tool>
            <Tool looks={looks} name="Redo" keys="⇧⌘Z" disabled={!future.length} onClick={desk.redo}>
              <Glyph d="M16 8H7.5A3.75 3.75 0 0 0 7.5 15.5H12M13 4.75L16.25 8L13 11.25" />
            </Tool>
            <Rule />
            <Tool looks={looks} name="Turn" keys="R" disabled={!some && !ghost} onClick={desk.turn}>
              <Glyph d="M15.5 10A5.5 5.5 0 1 1 13.5 5.75M14 2.75V6H10.75" />
            </Tool>
            <Tool looks={looks} name="Mirror" keys="X" disabled={!some && !ghost} onClick={desk.flip}>
              <Glyph d="M10 3V17M7.5 5.5V14.5L3 14.5ZM12.5 5.5V14.5L17 14.5Z" fill="M7.5 5.5V14.5L3 14.5Z" />
            </Tool>
            <Tool looks={looks} name="Duplicate" keys="⌘D" disabled={!some} onClick={desk.copy}>
              <CopyIcon size={17} />
            </Tool>
            <Tool looks={looks} name="Delete" keys="⌫" disabled={!some} onClick={desk.remove}>
              <TrashIcon size={17} />
            </Tool>
          </>
        )}
        <span className="min-w-2 flex-1" />
        {actions?.(desk)}
        {full !== null && (
          <Tool
            looks={looks}
            name={full ? "Leave full screen" : "Full screen"}
            onClick={() => (full ? document.exitFullscreen() : outer.current?.requestFullscreen())?.catch(() => {})}
          >
            <Glyph
              d={
                full
                  ? "M8 3.5V8H3.5M12 3.5V8H16.5M8 16.5V12H3.5M12 16.5V12H16.5"
                  : "M3.5 7.5V3.5H7.5M12.5 3.5H16.5V7.5M16.5 12.5V16.5H12.5M7.5 16.5H3.5V12.5"
              }
            />
          </Tool>
        )}
      </div>
      <div
        className={cn(
          "grid",
          full && "min-h-0 flex-1 @min-[40rem]:grid-rows-[minmax(0,1fr)] @max-[40rem]:grid-rows-[auto_minmax(0,1fr)]",
          readOnly ? "grid-cols-1" : "@min-[40rem]:grid-cols-[10.5rem_minmax(0,1fr)]",
        )}
        style={{ "--tall": full ? "100%" : `${height}px` } as never}
      >
        {!readOnly && (
          <section
            aria-label="Symbols"
            className="flex min-w-0 flex-col border-(--btn-line) @max-[40rem]:border-b @min-[40rem]:h-(--tall) @min-[40rem]:border-e"
          >
            <div className="p-2 pb-0 @max-[40rem]:hidden">
              <Input
                {...looks}
                size="small"
                variant="soft"
                aria-label="Search symbols"
                placeholder="Search"
                before={<SearchIcon size={14} />}
                value={query}
                onValueChange={setQuery}
              />
            </div>
            <div
              tabIndex={0}
              role="group"
              aria-label="Symbols to place"
              className={cn(
                "min-h-0 flex-1 p-2 @max-[40rem]:flex @max-[40rem]:overflow-x-auto @min-[40rem]:overflow-y-auto",
                lineInside,
              )}
            >
              {groups.map((group) => (
                <div key={group} role="group" aria-label={group} className="@max-[40rem]:contents @min-[40rem]:mb-3">
                  <p className="px-1 pt-1 pb-1.5 text-[0.75rem] text-(--btn-muted) @max-[40rem]:hidden">{group}</p>
                  <div className="@max-[40rem]:contents @min-[40rem]:grid @min-[40rem]:grid-cols-2 @min-[40rem]:gap-1">
                    {found
                      .filter((kind) => facts[kind].group === group)
                      .map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          aria-pressed={ghost?.kind === kind}
                          onPointerDown={carry(kind)}
                          onClick={() => {
                            if (carried.current) return void (carried.current = false);
                            place(ghost?.kind === kind ? null : kind);
                            desk.focus();
                          }}
                          className={cn(
                            "flex min-w-0 shrink-0 cursor-pointer touch-manipulation flex-col items-center gap-1 rounded-[min(0.5rem,var(--btn-corner))] border border-transparent px-1 pt-2 pb-1.5 text-(--btn-text) transition-colors duration-150 select-none hover:bg-(--btn-soft) aria-pressed:border-(--btn-text) @max-[40rem]:w-20",
                            line,
                          )}
                        >
                          <Preview kind={kind} box={symbols === "box"} className="h-8 w-14" />
                          <span className="w-full truncate text-center text-[0.6875rem] tracking-tight text-(--btn-muted)">
                            {facts[kind].short ?? facts[kind].title}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              ))}
              {!found.length && <p className="p-2 text-(--btn-muted)">No symbol has that name</p>}
            </div>
          </section>
        )}
        <div className="relative min-w-0">
          <CadSurface
            cad={cad}
            label={label}
            height={full ? "100%" : height}
            rulers={rulers}
            step={step}
            snaps={snaps}
            grab={tool === "hand" || readOnly || Boolean(live)}
            arrow={tool === "select" && !ghost}
            onDown={down}
            onTap={tap}
            onKey={keys}
            onCursor={setCursor}
            dropRef={(element) => {
              surface.current = element;
            }}
            corner={<CadZoom cad={cad} />}
            over={(now) => (
              <g className="pointer-events-none">
                {wires && wiring.length > 0 && (
                  <path d={path(now ? route(now.at) : wiring)} strokeWidth="2" strokeDasharray="5 4" />
                )}
                {ghost && now && drawPart({ id: "ghost", at: now.at, ...ghost }, true)}
                {dragging && drawPart({ id: "ghost", ...dragging }, true)}
              </g>
            )}
          >
            {under}
            {shown.wires.map((wire) => (
              <g
                key={wire.id}
                data-cad={wire.id}
                className={cn(tint ? tint(wire.layer ?? base) : "text-(--btn-live)", "cursor-pointer")}
              >
                <path d={path(wire.points)} stroke="transparent" strokeWidth="12" />
                <path d={path(wire.points)} strokeWidth={picked.has(wire.id) ? 2.5 : undefined} />
              </g>
            ))}
            {live?.flow}
            {shown.parts.map((part) => drawPart(part))}
            {joints(shown.parts, shown.wires).map(({ at }) => (
              <circle
                key={at.join()}
                cx={at[0] * UNIT}
                cy={at[1] * UNIT}
                r="3"
                fill={tint ? "currentColor" : "var(--btn-live)"}
                stroke="none"
              />
            ))}
            {!readOnly &&
              !live &&
              open.map((at, index) => (
                <circle
                  key={index}
                  cx={at[0] * UNIT}
                  cy={at[1] * UNIT}
                  r={(3.5 / px) * UNIT}
                  fill="var(--btn-panel)"
                  className="pointer-events-none stroke-(--btn-muted)"
                />
              ))}
            {shown.notes.map((each) => {
              const [l, t, r, b] = noteBox(each).map((side) => side * UNIT);
              return (
                <g key={each.id} data-cad={each.id} className={tint?.(each.layer ?? base)}>
                  <rect x={l} y={t} width={r - l} height={b - t} fill="transparent" stroke="none" />
                  <text x={l} y={each.at[1] * UNIT} fontSize="13" fill="currentColor" stroke="none">
                    {each.text}
                  </text>
                </g>
              );
            })}
            {edges && !live && (
              <g className="pointer-events-none">
                <path
                  d={`M${(edges[0] - 0.1) * UNIT} ${(edges[1] - 0.1) * UNIT}H${(edges[2] + 0.1) * UNIT}V${(edges[3] + 0.1) * UNIT}H${(edges[0] - 0.1) * UNIT}Z`}
                  strokeWidth="1"
                  strokeDasharray="4 3"
                  className="stroke-(--btn-muted)"
                />
                <path
                  d={grips([
                    ...all.parts.filter(({ id }) => picked.has(id)).flatMap(pinsOf),
                    ...all.wires.filter(({ id }) => picked.has(id)).flatMap(({ points }) => points),
                  ])}
                  fill="currentColor"
                  stroke="none"
                />
              </g>
            )}
            {box && (
              // To the right it takes what fits inside. To the left it also takes what it touches.
              <path
                d={`M${box.from[0] * UNIT} ${box.from[1] * UNIT}H${box.to[0] * UNIT}V${box.to[1] * UNIT}H${box.from[0] * UNIT}Z`}
                strokeWidth="1"
                strokeDasharray={box.to[0] < box.from[0] ? "5 4" : undefined}
                fill="currentColor"
                fillOpacity="0.05"
              />
            )}
          </CadSurface>
          {!readOnly && !draft && !box && ((picked.size > 0 && !live) || side) && (
            <section
              aria-label="Properties"
              tabIndex={0}
              className={cn(
                "min-w-0 bg-(--btn-float) @max-[40rem]:border-t @max-[40rem]:border-(--btn-line) @min-[40rem]:absolute @min-[40rem]:top-9 @min-[40rem]:max-h-[calc(100%-6.5rem)] @min-[40rem]:w-54 @min-[40rem]:overflow-y-auto @min-[40rem]:rounded-[min(0.75rem,var(--btn-corner))] @min-[40rem]:border @min-[40rem]:border-(--btn-line)",
                // Beside what it is about, not over it.
                edges && (edges[0] + edges[2]) / 2 > cad.toWorld(cad.size[0] / 2, 0)[0]
                  ? "@min-[40rem]:left-9"
                  : "@min-[40rem]:right-3",
                lineInside,
              )}
            >
              <div className="flex flex-col gap-3 p-3 empty:hidden">
                {one && "kind" in one ? (
                  <>
                    <div className="flex items-center gap-3">
                      <Preview kind={one.kind} box={symbols === "box"} className="h-9 w-14 shrink-0" />
                      <p className="min-w-0 flex-1 truncate font-medium">{facts[one.kind].title}</p>
                      <button
                        type="button"
                        aria-label="Clear the selection"
                        onClick={() => pick([])}
                        className={cn(quiet, "size-7")}
                      >
                        <CloseIcon size={14} />
                      </button>
                    </div>
                    {facts[one.kind].letter && (
                      <Input
                        key={`${one.id}-name`}
                        {...looks}
                        size="small"
                        label="Name"
                        value={one.name ?? ""}
                        onValueChange={(name) => desk.edit(one.id, { name })}
                      />
                    )}
                    {facts[one.kind].value !== undefined && (
                      <EngineeringInput
                        key={`${one.id}-value`}
                        {...looks}
                        size="small"
                        label="Value"
                        unit={unitOf(one.kind)}
                        value={one.value ?? null}
                        series={one.kind === "resistor" ? "E24" : undefined}
                        onValueChange={(amount) => amount !== null && desk.edit(one.id, { value: amount })}
                      />
                    )}
                    {one.kind === "switch" && (
                      <Switch
                        {...looks}
                        size="small"
                        label="Closed"
                        checked={one.closed ?? false}
                        onCheckedChange={(closed) => desk.edit(one.id, { closed })}
                      />
                    )}
                    {detail?.(desk, one)}
                    <Facts
                      rows={[
                        ["Place", `${nearText(one.at[0])}, ${nearText(one.at[1])}`],
                        ["Turned", `${one.turn ?? 0}°${one.flip ? ", mirrored" : ""}`],
                      ]}
                    />
                  </>
                ) : one && "text" in one ? (
                  <>
                    <Input
                      key={one.id}
                      {...looks}
                      size="small"
                      label="Note"
                      value={one.text}
                      onValueChange={(text) => desk.edit(one.id, { text })}
                    />
                    {detail?.(desk, one)}
                  </>
                ) : picked.size ? (
                  <>
                    <p className="font-medium">{one ? "Wire" : `${picked.size} selected`}</p>
                    {one && detail?.(desk, one)}
                    {!one && (
                      <Facts
                        rows={(
                          [
                            ["Parts", all.parts.filter(({ id }) => picked.has(id)).length],
                            ["Wires", all.wires.filter(({ id }) => picked.has(id)).length],
                            ["Notes", all.notes.filter(({ id }) => picked.has(id)).length],
                          ] as const
                        )
                          .filter(([, count]) => count)
                          .map(([name, count]) => [name, String(count)])}
                      />
                    )}
                  </>
                ) : null}
              </div>
              {side?.(desk)}
            </section>
          )}
        </div>
      </div>
      {bottom?.(desk)}
      <div className="flex min-h-9 items-center gap-3 border-t border-(--btn-line) px-3 text-[0.75rem] text-(--btn-muted)">
        <span className={cn(fact, "w-26 shrink-0 text-(--btn-text) @max-lg:hidden")} dir="ltr">
          {cursor ? `${cursor.at[0].toFixed(2)}, ${cursor.at[1].toFixed(2)}`.replaceAll("-", "−") : "–"}
        </span>
        <span className="min-w-0 flex-1 truncate">{hint}</span>
        {!readOnly && !live && open.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const [x, y] = open[0];
              cad.fit([x - 2.5, y - 2, x + 2.5, y + 2]);
            }}
            className={cn(
              "shrink-0 cursor-pointer underline decoration-(--btn-faint) underline-offset-3 hover:text-(--btn-text) @max-lg:hidden",
              line,
            )}
          >
            {open.length === 1 ? "1 open end" : `${open.length} open ends`}
          </button>
        )}
        {!readOnly && (
          <span className="flex shrink-0 gap-1">
            {(
              [
                ["Snap", snapping, setSnapping],
                ["Straight", lined, setLined],
              ] as const
            ).map(([name, on, set]) => (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => set(!on)}
                className={cn(
                  "h-6 cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] px-2 transition-colors duration-150 hover:bg-(--btn-soft) aria-pressed:bg-(--btn-soft) aria-pressed:text-(--btn-text)",
                  line,
                )}
              >
                {name}
              </button>
            ))}
          </span>
        )}
        <span role="status" className="sr-only">
          {said}
        </span>
      </div>
      <ul aria-label="What is drawn" className="sr-only">
        {[...shown.parts, ...shown.notes].map((each) => (
          <li key={each.id}>{spell(each)}</li>
        ))}
      </ul>
    </div>
  );
}

const sides = (a: CadAt, b: CadAt): CadBox => [
  Math.min(a[0], b[0]),
  Math.min(a[1], b[1]),
  Math.max(a[0], b[0]),
  Math.max(a[1], b[1]),
];

export function Facts({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="flex flex-col gap-1.5">
      {rows.map(([name, text]) => (
        <div key={name} className="flex justify-between gap-3">
          <dt className="text-(--btn-muted)">{name}</dt>
          <dd className={fact} dir="ltr">
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
