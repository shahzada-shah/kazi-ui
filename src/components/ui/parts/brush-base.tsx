"use client";

import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { RangeSlider } from "../range-slider";
import { ToggleButtonGroup } from "../toggle-button-group";
import { line } from "./button-parts";
import { dress } from "./dress";
import { UndoIcon } from "./signs";

/** One thing that was done to the mask. Every number is in hundredths of the width of the picture. */
export type MaskMark = {
  kind: "paint" | "erase" | "box" | "invert";
  size?: number;
  points?: readonly (readonly [x: number, y: number])[];
};
export type BrushBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The address of the picture. */
    src?: string;
    /** What it shows, for screen readers. */
    alt?: string;
    /** The shape of the picture, as `"4 / 3"`. */
    ratio?: string;
    /** What was painted, when you keep it yourself. */
    value?: readonly MaskMark[];
    /** What is painted at the start. */
    defaultValue?: readonly MaskMark[];
    /** Runs after every stroke, with the mask as a picture: white where something should change. It is empty when nothing is painted. */
    onValueChange?: (value: readonly MaskMark[], mask: string) => void;
    /** How wide the brush is at the start, in hundredths of the width. */
    defaultSize?: number;
    /** What the picture is for, for screen readers. */
    label?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const words = {
  paint: "Paint",
  erase: "Erase",
  size: "Brush size",
  undo: "Undo",
  clear: "Clear",
  tool: "Tool",
  painted: "Painted",
  erased: "Erased",
  undone: "Taken back",
  cleared: "Cleared",
  down: "The brush is down",
  up: "The brush is up",
};
const hint =
  "The arrow keys move the brush, and Shift moves it further. Space puts it down and lifts it. The square brackets change its size, and E changes between paint and erase.";
const NONE: readonly MaskMark[] = [];
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const round = (value: number) => Math.round(value * 10) / 10;
const way = (points: MaskMark["points"] = []) =>
  points.length === 1 ? `M${points[0].join(" ")}h.01` : `M${points.map((point) => point.join(" ")).join("L")}`;
const BIG = 2000;

/** Everything drawn one over the other. A mask that is turned over is drawn turned over in what comes after. */
function layers(marks: readonly MaskMark[]) {
  const turns = marks.filter(({ kind }) => kind === "invert").length;
  let turned = turns % 2 === 1;
  const start = turned ? "#fff" : "#000";
  const drawn = marks.flatMap((mark) => {
    if (mark.kind === "invert") {
      turned = !turned;
      return [];
    }
    return [{ ...mark, color: (mark.kind === "erase") === turned ? "#fff" : "#000" }];
  });
  return { start, drawn };
}

/** The mask as a picture. It is made of lines, so it can be drawn at any size. */
export function maskOf(marks: readonly MaskMark[], high: number) {
  if (!marks.length) return "";
  const { start, drawn } = layers(marks);
  const shapes = drawn.map(({ kind, points = [], size, color }) => {
    if (kind !== "box")
      return `<path d="${way(points)}" fill="none" stroke="${color}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [[x, y], [far, low]] = [points[0], points[1]];
    return `<rect x="${Math.min(x, far)}" y="${Math.min(y, low)}" width="${Math.abs(far - x)}" height="${Math.abs(low - y)}" fill="${color}"/>`;
  });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${high}" width="${BIG}" height="${Math.round((BIG * high) / 100)}"><rect width="100" height="${high}" fill="${start}"/>${shapes.join("")}</svg>`)}`;
}

export type BrushParts = {
  /** More tools, by name. A tool called `box` draws a rectangle. */
  tools?: readonly { value: string; label: string }[];
  /** Before the button that clears. */
  extra?: (marks: readonly MaskMark[], set: (marks: readonly MaskMark[], said: string) => void) => ReactNode;
};

export function BrushBase({
  src,
  alt = "",
  ratio = "4 / 3",
  value,
  defaultValue = NONE,
  onValueChange,
  defaultSize = 8,
  label = "What should change",
  labels,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: BrushBaseProps & { parts?: BrushParts }) {
  const say = { ...words, ...labels };
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [wide, tall = 1] = ratio.split("/").map(Number);
  const high = round((100 * tall) / wide) || 75;
  const board = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useKept<readonly MaskMark[]>(value, defaultValue, (next) =>
    onValueChange?.(next, maskOf(next, high)),
  );
  const [doing, setDoing] = useState<MaskMark | null>(null);
  const [tool, setTool] = useState("paint");
  const [size, setSize] = useState(defaultSize);
  const [spot, setSpot] = useState<readonly [number, number] | null>(null);
  const [keyed, setKeyed] = useState(false);
  const [said, setSaid] = useState("");
  const set = (next: readonly MaskMark[], what: string) => {
    setMarks(next);
    setSaid(what);
  };
  const finish = (mark: MaskMark) => {
    setDoing(null);
    const [from, to] = mark.points ?? [];
    if (mark.kind === "box" && (!to || Math.abs(from[0] - to[0]) < 0.5 || Math.abs(from[1] - to[1]) < 0.5)) return;
    set([...marks, mark], mark.kind === "erase" ? say.erased : say.painted);
  };
  const begin = (point: readonly [number, number]): MaskMark =>
    tool === "box"
      ? { kind: "box", points: [point] }
      : { kind: tool === "erase" ? "erase" : "paint", size, points: [point] };
  const add = (mark: MaskMark, point: readonly [number, number]): MaskMark => ({
    ...mark,
    points: mark.kind === "box" ? [mark.points![0], point] : [...mark.points!, point],
  });
  const where = (event: { clientX: number; clientY: number }) => {
    const box = board.current!.getBoundingClientRect();
    return [
      round(within(((event.clientX - box.left) / (box.width || 1)) * 100, 0, 100)),
      round(within(((event.clientY - box.top) / (box.height || 1)) * high, 0, high)),
    ] as const;
  };
  const press = (event: PointerEvent<HTMLElement>) => {
    if (disabled || event.button > 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setKeyed(false);
    setDoing(begin(where(event)));
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    if (disabled) return;
    const point = where(event);
    if (event.pointerType !== "touch" || doing) setSpot(point);
    if (doing && !keyed) setDoing(add(doing, point));
  };
  const resize = (by: number) => setSize((now) => within(now + by, 1, 30));
  const back = () => marks.length && set(marks.slice(0, -1), say.undone);
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      return void back();
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const step = event.shiftKey ? 10 : 2;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    const at = spot ?? ([50, high / 2] as const);
    if (by) {
      const next = [round(within(at[0] + by[0], 0, 100)), round(within(at[1] + by[1], 0, high))] as const;
      setSpot(next);
      if (doing) setDoing(add(doing, next));
    } else if (event.key === " " || event.key === "Enter") {
      setSpot(at);
      if (doing) finish(doing);
      else {
        setKeyed(true);
        setDoing(begin(at));
        setSaid(say.down);
      }
    } else if (event.key === "Escape" && doing) {
      setDoing(null);
      setSaid(say.up);
    } else if (event.key === "[" || event.key === "]") resize(event.key === "[" ? -1 : 1);
    else if (event.key.toLowerCase() === "e") setTool(tool === "erase" ? "paint" : "erase");
    else return;
    event.preventDefault();
  };
  const { start, drawn } = layers(doing ? [...marks, doing] : marks);
  const small = { ...looks, size: "small" as const, variant: "quiet" as const };
  return (
    <div
      {...props}
      {...dress(
        { ...looks, className, style },
        "grid w-full min-w-0 gap-3 text-start text-sm",
        disabled && "opacity-50",
      )}
    >
      <div
        ref={board}
        role="application"
        aria-label={alt ? `${label}: ${alt}` : label}
        aria-describedby={`${id}-hint`}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={keys}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={() => doing && !keyed && finish(doing)}
        onPointerCancel={() => setDoing(null)}
        onPointerLeave={() => !doing && setSpot(null)}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setSpot(spot ?? [50, high / 2])}
        onBlur={() => {
          setSpot(null);
          if (doing) finish(doing);
        }}
        dir="ltr"
        className={cn(
          "relative w-full touch-none overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) select-none",
          line,
          disabled ? "cursor-default" : tool === "box" ? "cursor-crosshair" : "cursor-none",
        )}
        style={{ aspectRatio: ratio }}
      >
        {src ? (
          <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
        ) : (
          <p className="grid h-full place-items-center px-4 text-center text-(--btn-muted)">No picture yet</p>
        )}
        <svg aria-hidden viewBox={`0 0 100 ${high}`} className="pointer-events-none absolute inset-0 size-full">
          {/* Stripes of both colors can be seen on any picture. */}
          <pattern
            id={`${id}-stripes`}
            width="1.6"
            height="1.6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="1.6" height="1.6" fill="#fff" fillOpacity="0.62" />
            <rect width="0.5" height="1.6" fill="#000" fillOpacity="0.62" />
          </pattern>
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height={high}>
            <rect width="100" height={high} fill={start} />
            {drawn.map(({ kind, points = [], size: thick, color }, index) =>
              kind === "box" ? (
                points[1] && (
                  <rect
                    key={index}
                    x={Math.min(points[0][0], points[1][0])}
                    y={Math.min(points[0][1], points[1][1])}
                    width={Math.abs(points[1][0] - points[0][0])}
                    height={Math.abs(points[1][1] - points[0][1])}
                    fill={color}
                  />
                )
              ) : (
                <path
                  key={index}
                  d={way(points)}
                  fill="none"
                  stroke={color}
                  strokeWidth={thick}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ),
            )}
          </mask>
          {(marks.length > 0 || doing) && (
            <rect data-mask="" width="100" height={high} fill={`url(#${id}-stripes)`} mask={`url(#${id}-mask)`} />
          )}
          {spot &&
            tool !== "box" &&
            [
              ["#000", 0.7],
              ["#fff", 0.3],
            ].map(([color, thick]) => (
              <circle
                key={color}
                cx={spot[0]}
                cy={spot[1]}
                r={size / 2}
                fill="none"
                stroke={String(color)}
                strokeWidth={thick}
                strokeDasharray={tool === "erase" ? "1.2 0.8" : undefined}
              />
            ))}
          {spot && tool === "box" && keyed && (
            <circle cx={spot[0]} cy={spot[1]} r="0.8" fill="#fff" stroke="#000" strokeWidth="0.3" />
          )}
        </svg>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)"
        />
      </div>
      <span id={`${id}-hint`} hidden>
        {hint}
      </span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ToggleButtonGroup
          {...looks}
          size="small"
          label={say.tool}
          disabled={disabled}
          items={[{ value: "paint", label: say.paint }, { value: "erase", label: say.erase }, ...(parts?.tools ?? [])]}
          value={tool}
          onValueChange={(next) => next && setTool(next)}
        />
        <RangeSlider
          {...looks}
          size="small"
          aria-label={say.size}
          hideValue
          min={1}
          max={30}
          disabled={disabled || tool === "box"}
          value={size}
          onValueChange={setSize}
          format={(now) => `${now}% of the width`}
          className="w-32"
        />
        <span className="ms-auto flex items-center gap-0.5">
          <Button
            {...small}
            icon={<UndoIcon />}
            aria-label={say.undo}
            disabled={disabled || !marks.length}
            onClick={() => back()}
          />
          {parts?.extra?.(marks, set)}
          <Button {...small} disabled={disabled || !marks.length} onClick={() => set([], say.cleared)}>
            {say.clear}
          </Button>
        </span>
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
