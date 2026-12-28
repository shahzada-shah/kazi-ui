"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { hueOf, hue, fact, useStill } from "./button-parts";
import {
  CadSurface,
  CadZoom,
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

type Shared = {
  id?: string;
  /** What it is. People then see it when they point at it, and can pick it. */
  name?: string;
  /** More about it, such as what it is made of. */
  detail?: string;
  /** The layer it is on. */
  layer?: string;
  /** Drawn with dashes, for what is behind something. */
  dashed?: boolean;
  /** Drawn thinner and in gray. */
  quiet?: boolean;
};
/** One shape. Every number is in the unit of the drawing. */
export type DrawingShape = Shared &
  (
    | { kind: "line"; points: readonly CadAt[]; /** The end is joined to the start. */ closed?: boolean }
    | {
        kind: "box";
        at: CadAt;
        size: readonly [width: number, height: number];
        /** How round its corners are. */ round?: number;
      }
    | { kind: "circle"; at: CadAt; radius: number; /** A cross through the middle, for a hole. */ marked?: boolean }
    | { kind: "arc"; at: CadAt; radius: number; /** In degrees, clockwise from the right. */ from: number; to: number }
    | {
        kind: "text";
        at: CadAt;
        text: string;
        /** The size of the letters. */ size?: number;
        align?: "start" | "middle" | "end";
      }
    | {
        kind: "dimension";
        from: CadAt;
        to: CadAt;
        /** How far beside it the line stands. Less than 0 is the other side. */ offset?: number;
        /** In place of the length. */ text?: string;
      }
  );
export type DrawingBaseProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** What is drawn, from the back to the front. */
    shapes?: readonly DrawingShape[];
    /** What one stands for. */
    unit?: string;
    /** What it is. */
    title?: string;
    /** How tall the drawing is, in pixels. */
    height?: number;
    /** Shows rulers along the edges. */
    rulers?: boolean;
    /** Shows the grid. */
    grid?: boolean;
    /** Runs with the id of a shape someone picked, or nothing. */
    onShapeSelect?: (id: string | null) => void;
    /** What it says without shapes. */
    empty?: ReactNode;
  };
export type DrawingExtras = {
  keep?: (shape: DrawingShape) => boolean;
  tint?: (shape: DrawingShape) => string | undefined;
  /** It is measured, not picked. */
  tool?: {
    tap: (at: CadAt, twice: boolean) => void;
    over: (cursor: CadCursor | null, cad: Cad) => ReactNode;
    key: (key: string) => boolean;
    last?: CadAt;
    says: ReactNode;
  };
  actions?: (cad: Cad) => ReactNode;
  /** Over the drawing, in the upper corner. */
  aside?: ReactNode;
};

const NONE: readonly DrawingShape[] = [];
const turned = (degrees: number) => (degrees * Math.PI) / 180;
const on = ([x, y]: CadAt, radius: number, degrees: number): CadAt => [
  Math.round((x + radius * Math.cos(turned(degrees))) * 1000) / 1000,
  Math.round((y + radius * Math.sin(turned(degrees))) * 1000) / 1000,
];
const idOf = (shape: DrawingShape, index: number) => shape.id ?? `shape-${index}`;

/** The places of a shape that matter: its ends, its middles and its center. */
export function placesOf(shape: DrawingShape): CadSnap[] {
  const along = (points: readonly CadAt[], closed: boolean): CadSnap[] => {
    const all = closed ? [...points, points[0]] : points;
    return [
      ...points.map((at) => ({ at, kind: "end" as const })),
      ...all.slice(1).map(([x, y], index) => ({
        at: [(x + all[index][0]) / 2, (y + all[index][1]) / 2] as const,
        kind: "middle" as const,
      })),
    ];
  };
  if (shape.kind === "line") return along(shape.points, Boolean(shape.closed));
  if (shape.kind === "box") {
    const [[x, y], [w, h]] = [shape.at, shape.size];
    return [
      ...along([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true), // prettier-ignore
      { at: [x + w / 2, y + h / 2], kind: "center" },
    ];
  }
  if (shape.kind === "circle")
    return [
      { at: shape.at, kind: "center" },
      ...[0, 90, 180, 270].map((each) => ({ at: on(shape.at, shape.radius, each), kind: "end" as const })),
    ];
  if (shape.kind === "arc")
    return [
      { at: shape.at, kind: "center" },
      ...[shape.from, shape.to].map((each) => ({ at: on(shape.at, shape.radius, each), kind: "end" as const })),
    ];
  return [];
}
/** Where the line of a dimension runs. */
const beside = ({ from, to, offset = 0 }: { from: CadAt; to: CadAt; offset?: number }) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [nx, ny] = [(to[1] - from[1]) / long, -(to[0] - from[0]) / long];
  const move = ([x, y]: CadAt): CadAt => [x + nx * offset, y + ny * offset];
  return { long, nx, ny, a: move(from), b: move(to) };
};
function boxOf(shape: DrawingShape): CadBox {
  const points: readonly CadAt[] =
    shape.kind === "line"
      ? shape.points
      : shape.kind === "box"
        ? [shape.at, [shape.at[0] + shape.size[0], shape.at[1] + shape.size[1]]]
        : shape.kind === "circle" || shape.kind === "arc"
          ? [
              [shape.at[0] - shape.radius, shape.at[1] - shape.radius],
              [shape.at[0] + shape.radius, shape.at[1] + shape.radius],
            ]
          : shape.kind === "dimension"
            ? [shape.from, shape.to, beside(shape).a, beside(shape).b]
            : [shape.at];
  return cover(points);
}
const cover = (points: readonly CadAt[]): CadBox => [
  Math.min(...points.map(([x]) => x)),
  Math.min(...points.map(([, y]) => y)),
  Math.max(...points.map(([x]) => x)),
  Math.max(...points.map(([, y]) => y)),
];

/** A length with its two arrows. The text keeps its size however far away the drawing is. */
export function Dimension({
  from,
  to,
  offset,
  text,
  scale,
}: {
  from: CadAt;
  to: CadAt;
  offset?: number;
  text: string;
  /** How many units of the SVG one pixel is. */
  scale: number;
}) {
  const { long, nx, ny, a, b } = beside({ from, to, offset });
  const [ax, ay, bx, by] = [a[0], a[1], b[0], b[1]].map((each) => each * UNIT);
  const [dx, dy] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const wide = text.length * 6.7 + 10;
  const pixels = (long * UNIT) / scale;
  // With little room the text stands beside the line, and the arrows come from outside.
  const tight = pixels < wide + 22;
  const arrow = (x: number, y: number, way: number) => {
    const [l, w] = [8 * scale * way * (tight ? -1 : 1), 2.6 * scale];
    return `M${x} ${y}L${x + dx * l + nx * w} ${y + dy * l + ny * w}L${x + dx * l - nx * w} ${y + dy * l - ny * w}Z`;
  };
  const past = 5 * scale * Math.sign(offset || 1);
  const leg = ([x, y]: CadAt, ex: number, ey: number) =>
    offset ? `M${x * UNIT + nx * past * 0.6} ${y * UNIT + ny * past * 0.6}L${ex + nx * past} ${ey + ny * past}` : "";
  const out = tight ? 16 * scale : 0;
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  // Read from below or from the right, as on paper.
  if (angle >= 90) angle -= 180;
  else if (angle < -90) angle += 180;
  const lift = tight ? 13 * scale * Math.sign(offset || 1) : 0;
  return (
    <g>
      <path
        strokeWidth="1"
        d={`${leg(from, ax, ay)}${leg(to, bx, by)}M${ax - dx * out} ${ay - dy * out}L${bx + dx * out} ${by + dy * out}`}
      />
      <path d={arrow(ax, ay, 1) + arrow(bx, by, -1)} fill="currentColor" stroke="none" />
      <g
        transform={`translate(${(ax + bx) / 2 + nx * lift} ${(ay + by) / 2 + ny * lift}) rotate(${Math.round(angle * 100) / 100}) scale(${scale})`}
      >
        <rect x={-wide / 2} y="-8" width={wide} height="16" fill="var(--btn-panel)" stroke="none" />
        <text y="4" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none" className="font-mono">
          {text}
        </text>
      </g>
    </g>
  );
}

export function DrawingBase({
  shapes = NONE,
  unit = "mm",
  title = "Drawing",
  height = 440,
  rulers = true,
  grid = true,
  onShapeSelect,
  empty = "Nothing is drawn",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  keep = () => true,
  tint,
  tool,
  actions,
  aside,
  ...props
}: DrawingBaseProps & DrawingExtras) {
  const still = useStill(motion);
  const [cursor, setCursor] = useState<CadCursor | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const all = shapes.map((shape, index) => ({ shape, id: idOf(shape, index) }));
  const shown = all.filter(({ shape }) => keep(shape));
  const corners4 = shapes.map(boxOf).flatMap(([l, t, r, b]): CadAt[] => [[l, t], [r, b]]); // prettier-ignore
  const cad = useCadView({
    bounds: corners4.length ? cover(corners4) : [0, 0, 100, 60],
    height,
    still,
    min: 0.0005,
    max: 20,
    most: 20,
    rulers,
  });
  const scale = UNIT / cad.px;
  const pick = (id: string | null) => {
    setPicked(id);
    onShapeSelect?.(id);
  };
  const told = shown.find(({ id }) => id === (picked ?? near))?.shape;
  const d = (points: readonly CadAt[]) => `M${points.map(([x, y]) => `${x * UNIT} ${y * UNIT}`).join("L")}`;
  const draw = (shape: DrawingShape) => {
    switch (shape.kind) {
      case "line":
        return <path d={`${d(shape.points)}${shape.closed ? "Z" : ""}`} />;
      case "box":
        return (
          <rect
            x={shape.at[0] * UNIT}
            y={shape.at[1] * UNIT}
            width={shape.size[0] * UNIT}
            height={shape.size[1] * UNIT}
            rx={(shape.round ?? 0) * UNIT}
          />
        );
      case "circle": {
        const [x, y, r] = [shape.at[0] * UNIT, shape.at[1] * UNIT, shape.radius * UNIT];
        return (
          <>
            <circle cx={x} cy={y} r={r} />
            {shape.marked && (
              <path
                d={`M${x - r * 1.5} ${y}H${x + r * 1.5}M${x} ${y - r * 1.5}V${y + r * 1.5}`}
                strokeWidth="1"
                className="stroke-(--btn-muted)"
              />
            )}
          </>
        );
      }
      case "arc": {
        const [a, b] = [on(shape.at, shape.radius, shape.from), on(shape.at, shape.radius, shape.to)];
        const r = shape.radius * UNIT;
        const far = (((shape.to - shape.from) % 360) + 360) % 360;
        return (
          <path d={`M${a[0] * UNIT} ${a[1] * UNIT}A${r} ${r} 0 ${far > 180 ? 1 : 0} 1 ${b[0] * UNIT} ${b[1] * UNIT}`} />
        );
      }
      case "text":
        return (
          <text
            x={shape.at[0] * UNIT}
            y={shape.at[1] * UNIT}
            fontSize={shape.size ? shape.size * UNIT : 12 * scale}
            textAnchor={shape.align ?? "start"}
            fill="currentColor"
            stroke="none"
          >
            {shape.text}
          </text>
        );
      case "dimension": {
        const long = Math.hypot(shape.to[0] - shape.from[0], shape.to[1] - shape.from[1]);
        return <Dimension {...shape} scale={scale} text={shape.text ?? nearText(long)} />;
      }
    }
  };
  const has = (shape: DrawingShape) => Boolean(shape.name) && !tool;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "@container w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      <div className="flex min-h-12 items-center gap-2 border-b border-(--btn-line) py-1.5 ps-4 pe-1.5">
        <p className="min-w-0 flex-1 truncate font-medium">{title}</p>
        {actions?.(cad)}
      </div>
      {shapes.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="relative">
          <CadSurface
            cad={cad}
            label={title}
            height={height}
            rulers={rulers}
            grid={grid}
            step={0}
            arrow={!tool}
            snaps={tool ? shown.flatMap(({ shape }) => placesOf(shape)) : undefined}
            onCursor={setCursor}
            onDown={tool && (() => undefined)}
            onTap={(now, target, _more, twice) => {
              if (tool) return tool.tap(now.at, twice);
              pick(target?.closest("[data-cad]")?.getAttribute("data-cad") ?? null);
            }}
            onKey={(event) => {
              if (tool?.key(event.key)) return true;
              if (event.key !== "Escape" || !picked) return false;
              pick(null);
              return true;
            }}
            over={tool && ((now) => <g className="pointer-events-none">{tool.over(now, cad)}</g>)}
            corner={<CadZoom cad={cad} fits />}
          >
            {shown.map(({ shape, id }) => (
              <g
                key={id}
                data-cad={has(shape) ? id : undefined}
                strokeDasharray={shape.dashed ? "6 4" : undefined}
                onPointerEnter={has(shape) ? () => setNear(id) : undefined}
                onPointerLeave={has(shape) ? () => setNear(null) : undefined}
                // Sizes have a color, and so does each layer, as in other drawing apps.
                style={
                  tint || shape.quiet
                    ? undefined
                    : { color: shape.kind === "dimension" ? hue(2) : shape.layer ? hueOf(shape.layer) : undefined }
                }
                className={cn(
                  (shape.quiet || shape.kind === "dimension") && "text-(--btn-muted)",
                  tint?.(shape),
                  has(shape) && "cursor-pointer",
                  shape.name &&
                    "[&>:is(rect,circle,path)]:fill-(--btn-panel) [&>:is(rect,circle,path)]:transition-[fill] [&>:is(rect,circle,path)]:duration-150",
                  has(shape) &&
                    (id === near || id === picked) &&
                    "[&>:is(rect,circle,path)]:fill-[color-mix(in_srgb,currentColor_14%,var(--btn-panel))]",
                  id === picked && "[&>:is(rect,circle,path)]:stroke-[2.5]",
                )}
              >
                {draw(shape)}
              </g>
            ))}
          </CadSurface>
          {aside}
        </div>
      )}
      <div className="flex min-h-9 items-center gap-3 border-t border-(--btn-line) px-4 text-[0.75rem] text-(--btn-muted)">
        <span role="status" className="min-w-0 flex-1 truncate">
          {tool ? (
            tool.says
          ) : told ? (
            <>
              <span className="font-medium text-(--btn-text)">{told.name}</span>
              {told.detail && ` ${told.detail}`}
            </>
          ) : (
            "Drag to move around, scroll to zoom"
          )}
        </span>
        <span className={cn(fact, "shrink-0")} dir="ltr">
          {cursor ? `${nearText(cursor.at[0])}, ${nearText(cursor.at[1])} ${unit}` : unit}
        </span>
      </div>
      <ul aria-label="What is drawn" className="sr-only">
        {shown
          .filter(({ shape }) => shape.name || shape.kind === "dimension")
          .map(({ shape, id }) => (
            <li key={id}>
              {shape.kind === "dimension" && !shape.name
                ? `Length ${shape.text ?? nearText(Math.hypot(shape.to[0] - shape.from[0], shape.to[1] - shape.from[1]))} ${unit}`
                : [shape.name, shape.detail].filter(Boolean).join(", ")}
            </li>
          ))}
      </ul>
    </div>
  );
}
