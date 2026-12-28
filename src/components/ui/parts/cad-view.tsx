"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as Press,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { scaleOf } from "@/lib/scale";
import { line } from "./button-parts";

/** How many pixels one unit of a drawing is at 100%. */
export const UNIT = 48;
export type CadAt = readonly [x: number, y: number];
export type CadBox = readonly [left: number, top: number, right: number, bottom: number];
/** A place things line up with, and what it is. */
export type CadSnap = { at: CadAt; kind: "end" | "middle" | "center" };
export type CadCursor = { at: CadAt; raw: CadAt; snap?: CadSnap };
type View = { x: number; y: number; k: number };

const RULER = 22;
export const near = (value: number, step: number) => (step ? Math.round(value / step) * step : value);

/** What part of a drawing shows, and how large. Until someone moves it, it fits the frame. */
export function useCadView({
  bounds,
  height,
  still,
  min = 0.15,
  max = 8,
  most = 1.5,
  rulers = false,
}: {
  bounds: CadBox;
  height: number;
  still: boolean;
  min?: number;
  max?: number;
  /** How large it gets when it fits the frame. */
  most?: number;
  rulers?: boolean;
}) {
  const [size, setSize] = useState<readonly [number, number]>([800, height]);
  const [own, setOwn] = useState<View | null>(null);
  const [measured, setMeasured] = useState(false);
  const frame = useRef<number>(0);
  const edge = rulers ? RULER : 0;
  const clamp = (k: number) => Math.min(max, Math.max(min, k));
  const around = ([left, top, right, bottom]: CadBox, up = most): View => {
    const [wide, tall] = [Math.max(right - left, 1), Math.max(bottom - top, 1)];
    const room = [size[0] - edge - 48, size[1] - edge - 48];
    const k = clamp(Math.min(up, room[0] / (wide * UNIT), room[1] / (tall * UNIT)));
    const px = k * UNIT;
    return {
      x: (left + right) / 2 - (size[0] + edge) / 2 / px,
      y: (top + bottom) / 2 - (size[1] + edge) / 2 / px,
      k,
    };
  };
  const first = around(bounds);
  const view = own ?? first;
  const go = (to: View, slow = true) => {
    cancelAnimationFrame(frame.current);
    if (!slow || still) return setOwn(to);
    const from = view;
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const part = Math.min(1, (now - start) / 180);
      const ease = 1 - (1 - part) ** 3;
      // Zoom goes by times, not by sums, so it looks even.
      const k = from.k * (to.k / from.k) ** ease;
      const far = to.k === from.k ? ease : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
      setOwn(part === 1 ? to : { x: from.x + (to.x - from.x) * far, y: from.y + (to.y - from.y) * far, k });
      if (part < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const resize = useCallback((wide: number, tall: number) => {
    setSize((old) => (old[0] === wide && old[1] === tall ? old : [wide, tall]));
    setMeasured(true);
  }, []);
  return {
    view,
    size,
    measured,
    edge,
    resize,
    /** Pixels for one unit, as it stands. */
    px: view.k * UNIT,
    toWorld: (x: number, y: number): CadAt => [view.x + x / (view.k * UNIT), view.y + y / (view.k * UNIT)],
    /** Larger or smaller, around a place in the frame. */
    zoom(times: number, x = (size[0] + edge) / 2, y = (size[1] + edge) / 2, slow = false) {
      const k = clamp(view.k * times);
      const [before, after] = [view.k * UNIT, k * UNIT];
      go({ x: view.x + x / before - x / after, y: view.y + y / before - y / after, k }, slow);
    },
    pan(x: number, y: number) {
      go({ ...view, x: view.x - x / (view.k * UNIT), y: view.y - y / (view.k * UNIT) }, false);
    },
    /** Keeps what shows as it is, whatever is drawn from now on. */
    hold: () => own || setOwn(view),
    /** Moves the middle to a place. */
    center: ([x, y]: CadAt) =>
      go({ ...view, x: x - size[0] / 2 / (view.k * UNIT), y: y - size[1] / 2 / (view.k * UNIT) }, false),
    fit: (box: CadBox = bounds) => go(around(box, most)),
    /** Lets it fit the frame by itself again. */
    loose: () => setOwn(null),
    /** How large it is beside how it first was. */
    ratio: view.k / first.k,
  };
}
export type Cad = ReturnType<typeof useCadView>;

type Act = {
  move?: (cursor: CadCursor, event: Press<HTMLElement>) => void;
  end?: (moved: boolean) => void;
};
const LEVELS = [0.1, 0.5, 1, 5, 10, 50, 100, 500, 1000, 5000, 10000];
const written = (value: number) => (Math.round(value * 100) / 100 || 0).toString().replace("-", "−");

/** Where a pointer is in the drawing, from its corner. */
function within(element: HTMLElement, x: number, y: number): [number, number] {
  const { left, top } = element.getBoundingClientRect();
  const scale = scaleOf(element);
  return [(x - left) / scale, (y - top) / scale];
}

/** The frame a drawing is worked on in: a grid that gets finer, rulers, and a crosshair that finds what it can snap to. */
export function CadSurface({
  cad,
  label,
  height,
  children,
  html,
  over,
  grid = true,
  rulers = false,
  crosshair = true,
  step = 0.5,
  snaps = [],
  straight,
  grab = false,
  arrow = false,
  onDown,
  onTap,
  onKey,
  onCursor,
  className,
  corner,
  dropRef,
}: {
  cad: Cad;
  label: string;
  height: number | string;
  /** Drawn in units of the drawing, 48 pixels for each. */
  children?: ReactNode;
  /** What is not SVG. It lies at 0, 0 and gets larger with the rest. */
  html?: ReactNode;
  /** Drawn over it, and drawn anew when the cursor moves. */
  over?: (cursor: CadCursor | null) => ReactNode;
  grid?: boolean;
  rulers?: boolean;
  crosshair?: boolean;
  /** What the cursor steps by. 0 lets it go anywhere. */
  step?: number;
  snaps?: readonly CadSnap[];
  /** Keeps the cursor straight beside or over this place. */
  straight?: CadAt;
  /** A drag moves the drawing. */
  grab?: boolean;
  /** An arrow in place of the crosshair. */
  arrow?: boolean;
  /** A press. What it gives back follows the drag. With nothing, a drag moves the drawing. */
  onDown?: (cursor: CadCursor, event: Press<HTMLElement>) => Act | undefined;
  /** A press without a drag, or Enter. */
  onTap?: (cursor: CadCursor, target: Element | null, more: boolean, twice: boolean) => void;
  onKey?: (event: KeyboardEvent<HTMLElement>, cursor: CadCursor | null) => boolean;
  onCursor?: (cursor: CadCursor | null) => void;
  className?: string;
  /** Stands in a corner, over the drawing. */
  corner?: ReactNode;
  dropRef?: (element: HTMLDivElement | null) => void;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const [cursor, setCursor] = useState<CadCursor | null>(null);
  const [held, setHeld] = useState(false);
  const [panning, setPanning] = useState(false);
  const act = useRef<(Act & { x: number; y: number; moved: boolean; target: Element; pan: boolean }) | null>(null);
  const fingers = useRef(new Map<number, readonly [number, number]>());
  const last = useRef({ time: 0, x: 0, y: 0 });
  const { view, size, px, edge, resize } = cad;

  const zoom = useRef(cad.zoom);
  useEffect(() => {
    zoom.current = cad.zoom;
  });
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    // The page scrolls with the wheel until someone works in the drawing.
    const wheel = (event: WheelEvent) => {
      const pinch = event.ctrlKey || event.metaKey;
      if (!pinch && !element.contains(document.activeElement)) return;
      event.preventDefault();
      const [x, y] = within(element, event.clientX, event.clientY);
      const far = Math.max(-60, Math.min(60, event.deltaY * (event.deltaMode ? 16 : 1)));
      zoom.current(Math.exp(-far * (pinch ? 0.01 : 0.004)), x, y);
    };
    element.addEventListener("wheel", wheel, { passive: false });
    const watch = new ResizeObserver(() => resize(element.clientWidth, element.clientHeight));
    watch.observe(element);
    return () => {
      element.removeEventListener("wheel", wheel);
      watch.disconnect();
    };
  }, [resize]);

  const find = (raw: CadAt): CadCursor => {
    const reach = 11 / px;
    let snap: CadSnap | undefined;
    let best = reach;
    for (const each of snaps) {
      const far = Math.hypot(each.at[0] - raw[0], each.at[1] - raw[1]);
      if (far < best) [best, snap] = [far, each];
    }
    if (snap) return { at: snap.at, raw, snap };
    let at: CadAt = [near(raw[0], step), near(raw[1], step)];
    if (straight)
      at =
        Math.abs(raw[0] - straight[0]) > Math.abs(raw[1] - straight[1]) ? [at[0], straight[1]] : [straight[0], at[1]];
    return { at, raw };
  };
  const show = (next: CadCursor | null) => {
    setCursor(next);
    onCursor?.(next);
  };
  const read = (event: Press<HTMLElement>) => {
    return find(cad.toWorld(...within(box.current!, event.clientX, event.clientY)));
  };
  const pinch = () => {
    const [a, b] = [...fingers.current.values()];
    return { far: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
  };

  // Lines closer together than 9 pixels would turn into a gray area.
  const fine = Math.max(
    0,
    LEVELS.findIndex((each) => each * px >= 9),
  );
  const [small, large] = [LEVELS[fine], LEVELS[Math.min(LEVELS.length - 1, fine + 1)]];
  const [right, bottom] = cad.toWorld(size[0], size[1]);
  const lines = (every: number, but?: number) => {
    const out = { x: [] as number[], y: [] as number[] };
    const skip = (index: number) => but && Math.abs((index * every) / but - Math.round((index * every) / but)) < 1e-6;
    for (let i = Math.ceil(view.x / every); i * every <= right; i++) if (!skip(i)) out.x.push(i * every);
    for (let i = Math.ceil(view.y / every); i * every <= bottom; i++) if (!skip(i)) out.y.push(i * every);
    return out;
  };
  const sx = (x: number) => Math.round((x - view.x) * px * 10) / 10;
  const sy = (y: number) => Math.round((y - view.y) * px * 10) / 10;
  const path = ({ x, y }: { x: number[]; y: number[] }) =>
    x.map((each) => `M${sx(each)} 0V${size[1]}`).join("") + y.map((each) => `M0 ${sy(each)}H${size[0]}`).join("");
  const main = lines(large);
  const strength = Math.min(1, (small * px - 7) / 12);
  const drag = grab || held;

  const down = (event: Press<HTMLDivElement>) => {
    if (event.button === 2 || (event.target as Element).closest("[data-cad-over]")) return;
    box.current!.focus({ preventScroll: true });
    if (event.pointerType === "touch") {
      fingers.current.set(event.pointerId, [event.clientX, event.clientY]);
      if (fingers.current.size === 2) {
        act.current?.end?.(false);
        act.current = null;
        return;
      }
    }
    if (event.button === 1) event.preventDefault();
    const now = read(event);
    const own = drag || event.button === 1 ? undefined : onDown?.(now, event);
    act.current = {
      ...own,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      target: event.target as Element,
      pan: !own,
    };
    show(now);
  };
  const move = (event: Press<HTMLDivElement>) => {
    if (fingers.current.has(event.pointerId) && fingers.current.size === 2) {
      const before = pinch();
      fingers.current.set(event.pointerId, [event.clientX, event.clientY]);
      const after = pinch();
      cad.zoom(after.far / (before.far || 1), ...within(box.current!, after.x, after.y));
      return;
    }
    const now = act.current;
    if (now && !now.moved && Math.hypot(event.clientX - now.x, event.clientY - now.y) < 4) return;
    if (now && !now.moved) {
      now.moved = true;
      // Not before, so that a press still lands on what it was on.
      box.current!.setPointerCapture?.(event.pointerId);
    }
    if (now?.pan) {
      setPanning(true);
      const scale = scaleOf(box.current!);
      cad.pan((event.clientX - now.x) / scale, (event.clientY - now.y) / scale);
      [now.x, now.y] = [event.clientX, event.clientY];
      return;
    }
    const next = read(event);
    show(next);
    now?.move?.(next, event);
  };
  const up = (event: Press<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId);
    const now = act.current;
    act.current = null;
    setPanning(false);
    if (!now) return;
    now.end?.(now.moved);
    if (now.moved || held || event.type !== "pointerup" || event.button === 1) return;
    const twice =
      event.timeStamp - last.current.time < 350 &&
      Math.hypot(event.clientX - last.current.x, event.clientY - last.current.y) < 6;
    last.current = { time: event.timeStamp, x: event.clientX, y: event.clientY };
    onTap?.(read(event), now.target, event.shiftKey, twice);
  };
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== box.current) return;
    if (onKey?.(event, cursor)) return event.preventDefault();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    const by = (step || 0.5) * (event.shiftKey ? 4 : 1);
    if (way) {
      const from = cursor?.at ?? cad.toWorld(size[0] / 2, size[1] / 2);
      const to: CadAt = [near(from[0] + way[0] * by, step), near(from[1] + way[1] * by, step)];
      const snap = snaps.find(({ at }) => Math.hypot(at[0] - to[0], at[1] - to[1]) < 1e-6);
      show({ at: to, raw: to, snap });
      const [x, y] = [sx(to[0]), sy(to[1])];
      if (x < edge + 12 || y < edge + 12 || x > size[0] - 12 || y > size[1] - 12) cad.center(to);
    } else if (event.key === "Enter" && cursor) {
      const { left, top } = box.current!.getBoundingClientRect();
      const scale = scaleOf(box.current!);
      const under = document
        .elementsFromPoint?.(left + sx(cursor.at[0]) * scale, top + sy(cursor.at[1]) * scale)
        .find((each) => each.closest("[data-cad]"));
      onTap?.(cursor, under ?? null, event.shiftKey, false);
    } else if (event.key === "+" || event.key === "=") cad.zoom(1.25, undefined, undefined, true);
    else if (event.key === "-") cad.zoom(0.8, undefined, undefined, true);
    else if (event.key === "0" || event.key === "f") cad.fit();
    else if (event.key === " ") setHeld(true);
    else return;
    event.preventDefault();
  };
  const [cx, cy] = cursor ? [sx(cursor.at[0]), sy(cursor.at[1])] : [0, 0];
  const cross = crosshair && !arrow && !drag;
  return (
    <div
      ref={(element) => {
        box.current = element;
        dropRef?.(element);
      }}
      role="application"
      aria-label={label}
      aria-roledescription="drawing"
      tabIndex={0}
      dir="ltr"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => !act.current && show(null)}
      onKeyDown={keys}
      onKeyUp={(event) => event.key === " " && setHeld(false)}
      onBlur={() => setHeld(false)}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        "relative min-w-0 touch-none overflow-clip bg-(--btn-panel) select-none",
        drag || panning ? (panning ? "cursor-grabbing" : "cursor-grab") : cross ? "cursor-none" : "cursor-default",
        line,
        "focus-visible:-outline-offset-1",
        className,
      )}
      style={{ height }}
    >
      <svg
        // Before it is measured, the whole frame is scaled, so nothing jumps.
        viewBox={cad.measured ? undefined : `0 0 ${size[0]} ${size[1]}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full text-(--btn-tone)"
      >
        {grid && (
          <g aria-hidden shapeRendering="crispEdges" className="stroke-(--btn-live)">
            <path d={path(lines(small, large))} strokeOpacity={0.05 * strength} />
            <path d={path(main)} strokeOpacity="0.11" />
          </g>
        )}
        <g
          stroke="currentColor"
          strokeWidth={Math.round(Math.min(1.5, Math.max(1, 0.7 + view.k)) * 100) / 100}
          transform={`translate(${-view.x * px} ${-view.y * px}) scale(${view.k})`}
          className="[&_:not(text)]:[vector-effect:non-scaling-stroke]"
        >
          {children}
          {over?.(cursor)}
        </g>
        {cross && cursor && (
          <g aria-hidden shapeRendering="crispEdges" strokeWidth="1" className="stroke-(--btn-live)">
            <path
              d={`M${edge} ${cy}H${cx - 6}M${cx + 6} ${cy}H${size[0]}M${cx} ${edge}V${cy - 6}M${cx} ${cy + 6}V${size[1]}`}
              strokeOpacity="0.4"
            />
            <path d={`M${cx - 5} ${cy - 5}h10v10h-10Z`} />
          </g>
        )}
        {cursor?.snap && (
          <path
            aria-hidden
            d={
              cursor.snap.kind === "middle"
                ? `M${cx} ${cy - 9}L${cx + 9} ${cy + 7}H${cx - 9}Z`
                : cursor.snap.kind === "center"
                  ? `M${cx - 8} ${cy}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0`
                  : `M${cx - 8} ${cy - 8}h16v16h-16Z`
            }
            strokeWidth="2"
            className="stroke-(--btn-green)"
          />
        )}
        {rulers && (
          <g aria-hidden className="fill-(--btn-muted) font-mono text-[0.625rem]" stroke="none">
            <path d={`M0 0H${size[0]}V${RULER}H${RULER}V${size[1]}H0Z`} className="fill-(--btn-panel)" />
            <path
              shapeRendering="crispEdges"
              strokeWidth="1"
              fill="none"
              className="stroke-(--btn-line)"
              d={`M${RULER} ${size[1]}V${RULER}H${size[0]}`}
            />
            <path
              shapeRendering="crispEdges"
              strokeWidth="1"
              fill="none"
              className="stroke-(--btn-faint)"
              d={[
                ...main.x.filter((x) => sx(x) > RULER).map((x) => `M${sx(x)} ${RULER}v-6`),
                ...main.y.filter((y) => sy(y) > RULER).map((y) => `M${RULER} ${sy(y)}h-6`),
                ...lines(small, large)
                  .x.filter((x) => sx(x) > RULER)
                  .map((x) => `M${sx(x)} ${RULER}v-3`),
                ...lines(small, large)
                  .y.filter((y) => sy(y) > RULER)
                  .map((y) => `M${RULER} ${sy(y)}h-3`),
              ].join("")}
            />
            {main.x
              .filter((x) => sx(x) > RULER + 6)
              .map((x) => (
                <text key={x} x={sx(x) + 3} y="11">
                  {written(x)}
                </text>
              ))}
            {main.y
              .filter((y) => sy(y) > RULER + 14)
              .map((y) => (
                <text key={y} transform={`translate(11 ${sy(y) - 3}) rotate(-90)`}>
                  {written(y)}
                </text>
              ))}
            {cursor && (
              <path
                className="fill-(--btn-live)"
                d={`M${cx - 4} ${RULER - 6}h8l-4 6ZM${RULER - 6} ${cy - 4}v8l6 -4Z`}
              />
            )}
          </g>
        )}
      </svg>
      {html && (
        <div
          className="absolute top-0 left-0 w-max origin-top-left"
          style={{ transform: `translate(${-view.x * px}px, ${-view.y * px}px) scale(${view.k})` }}
        >
          {html}
        </div>
      )}
      {corner && (
        <div data-cad-over="" className="absolute end-3 bottom-3 cursor-default">
          {corner}
        </div>
      )}
    </div>
  );
}

/** The buttons for how large a drawing shows. */
export function CadZoom({
  cad,
  fits = false,
  className,
}: {
  cad: Cad;
  /** What fits is 100%. */ fits?: boolean;
  className?: string;
}) {
  const shown = Math.round((fits ? cad.ratio : cad.view.k) * 100);
  const button = cn(
    "grid h-8 min-w-8 cursor-pointer place-items-center rounded-[min(0.375rem,var(--btn-corner))] transition-colors duration-150 hover:bg-(--btn-soft)",
    line,
  );
  return (
    <div
      role="group"
      aria-label="Zoom"
      className={cn(
        "flex items-center rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-float) p-0.5 text-(--btn-text)",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Zoom out"
        className={button}
        onClick={() => cad.zoom(0.8, undefined, undefined, true)}
      >
        <Glyph d="M5 10H15" />
      </button>
      <button
        type="button"
        aria-label={`${shown}%, fit to the frame`}
        title="Fit"
        className={cn(button, "w-13 font-mono text-[0.75rem] tabular-nums")}
        onClick={() => cad.fit()}
      >
        {shown}%
      </button>
      <button
        type="button"
        aria-label="Zoom in"
        className={button}
        onClick={() => cad.zoom(1.25, undefined, undefined, true)}
      >
        <Glyph d="M5 10H15M10 5V15" />
      </button>
    </div>
  );
}

/** A small sign for a drawing tool. */
export const Glyph = ({ d, fill }: { d: string; fill?: string }) => (
  <svg
    aria-hidden
    width="18"
    height="18"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="block shrink-0"
  >
    {fill && <path d={fill} fill="currentColor" fillOpacity="0.18" />}
    <path d={d} />
  </svg>
);
export const nearText = written;
