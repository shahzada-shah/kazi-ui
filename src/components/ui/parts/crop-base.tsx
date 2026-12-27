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
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { fact } from "./button-parts";
import { dress } from "./dress";

/** A part of a picture, in its own pixels. */
export type CropArea = { x: number; y: number; width: number; height: number };

export type CropBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The address of the picture. */
    src?: string;
    /** What it shows, for people who cannot see it. */
    alt?: string;
    /** The part to keep, in pixels of the picture, when you keep it yourself. */
    value?: CropArea;
    /** The part at the start. Left out, it is most of the picture. */
    defaultValue?: CropArea;
    /** Runs while the part changes. */
    onValueChange?: (area: CropArea) => void;
    /** The least it is wide and high, in pixels of the picture. */
    min?: number;
    /** Leaves out the thirds. */
    hideGrid?: boolean;
    /** The words screen readers hear. */
    labels?: { frame?: string; topLeft?: string; topRight?: string; bottomLeft?: string; bottomRight?: string };
  };

type Size = { width: number; height: number };
type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
const corners4: readonly Corner[] = ["topLeft", "topRight", "bottomLeft", "bottomRight"];
const words = {
  frame: "Part to keep",
  topLeft: "Top left corner",
  topRight: "Top right corner",
  bottomLeft: "Bottom left corner",
  bottomRight: "Bottom right corner",
};
const within = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high));

/** The largest part with a shape, in the middle of a picture. */
export function middle(all: Size, shape: number | null, part = 0.8): CropArea {
  let [width, height] = [all.width * part, all.height * part];
  if (shape) {
    if (width / height > shape) width = height * shape;
    else height = width / shape;
  }
  return whole({ x: (all.width - width) / 2, y: (all.height - height) / 2, width, height });
}
const whole = ({ x, y, width, height }: CropArea): CropArea => ({
  x: Math.round(x),
  y: Math.round(y),
  width: Math.round(width),
  height: Math.round(height),
});

/** Moves one corner. The corner across from it stays. */
function stretch(
  area: CropArea,
  corner: Corner,
  x: number,
  y: number,
  all: Size,
  min: number,
  shape: number | null,
): CropArea {
  const [left, top] = [corner.endsWith("Left"), corner.startsWith("top")];
  const [fixedX, fixedY] = [left ? area.x + area.width : area.x, top ? area.y + area.height : area.y];
  const [roomX, roomY] = [left ? fixedX : all.width - fixedX, top ? fixedY : all.height - fixedY];
  let width = within(area.width + (left ? -x : x), Math.min(min, roomX), roomX);
  let height = within(area.height + (top ? -y : y), Math.min(min, roomY), roomY);
  if (shape) {
    width = Math.min(Math.abs(x) >= Math.abs(y) ? width : height * shape, roomX, roomY * shape);
    height = width / shape;
  }
  return whole({ x: left ? fixedX - width : fixedX, y: top ? fixedY - height : fixedY, width, height });
}

export function CropBase({
  src,
  alt = "",
  value,
  defaultValue,
  onValueChange,
  min = 40,
  hideGrid = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  shape = null,
  turn = 0,
  tools,
  onSize,
  ...props
}: CropBaseProps & {
  /** Keeps this shape: how much wider than high. */
  shape?: number | null;
  /** How far the picture is turned, in quarters. */
  turn?: number;
  /** Stands beside the size. */
  tools?: ReactNode;
  /** Hears how large the picture is, as it stands. */
  onSize?: (size: Size) => void;
}) {
  const said = { ...words, ...labels };
  const image = useRef<HTMLImageElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const [broken, setBroken] = useState(false);
  const [area, setArea] = useKept<CropArea | null>(
    value,
    defaultValue ?? null,
    (next) => next && onValueChange?.(next),
  );
  const sideways = turn % 2 !== 0;
  const all = natural && (sideways ? { width: natural.height, height: natural.width } : natural);

  const read = () => {
    const element = image.current;
    if (!element?.naturalWidth) return;
    setNatural({ width: element.naturalWidth, height: element.naturalHeight });
    onSize?.({ width: element.naturalWidth, height: element.naturalHeight });
  };
  useEffect(() => {
    // It may be there before this code is.
    if (image.current?.complete) read();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- Later pictures say so themselves.

  const now = all && (area ?? middle(all, shape));
  const change = (next: CropArea) =>
    now &&
    (next.x !== now.x || next.y !== now.y || next.width !== now.width || next.height !== now.height) &&
    setArea(next);
  const act = (from: CropArea, corner: Corner | null, x: number, y: number) => {
    if (!all) return;
    if (corner) change(stretch(from, corner, x, y, all, min, shape));
    else
      change(
        whole({
          ...from,
          x: within(from.x + x, 0, all.width - from.width),
          y: within(from.y + y, 0, all.height - from.height),
        }),
      );
  };
  function drag(event: PointerEvent<HTMLElement>, corner: Corner | null) {
    if (!all || !now) return;
    event.stopPropagation();
    const each = all.width / (frame.current?.getBoundingClientRect().width || all.width);
    const start = now;
    pull(event, { move: (x, y) => act(start, corner, x * each, y * each) });
  }
  function keys(event: KeyboardEvent<HTMLElement>, corner: Corner | null) {
    const step = event.shiftKey ? 10 : 1;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!by || !now) return;
    event.preventDefault();
    event.stopPropagation();
    act(now, corner, by[0], by[1]);
  }
  const size = now ? `${now.width} × ${now.height}` : "";
  const percent = (value: number, of: number) => `${(value / of) * 100}%`;
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div
        ref={frame}
        dir="ltr"
        className="relative isolate grid touch-none place-items-center overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) select-none"
        style={{ aspectRatio: all ? `${all.width} / ${all.height}` : "4 / 3" }}
      >
        {src && !broken ? (
          <img
            ref={image}
            src={src}
            alt={alt}
            draggable={false}
            onLoad={read}
            onError={() => setBroken(true)}
            className="absolute max-w-none"
            style={
              all
                ? { width: sideways ? percent(all.height, all.width) : "100%", rotate: `${turn * 90}deg` }
                : { width: "100%", height: "100%", objectFit: "contain" }
            }
          />
        ) : (
          <p role={broken ? "alert" : undefined} className="px-4 text-center text-(--btn-muted)">
            {broken ? "This picture did not load." : "No picture yet"}
          </p>
        )}
        {all && now && !broken && (
          <>
            <svg
              aria-hidden
              viewBox={`0 0 ${all.width} ${all.height}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full fill-black/55"
            >
              <path
                fillRule="evenodd"
                d={`M0 0H${all.width}V${all.height}H0ZM${now.x} ${now.y}H${now.x + now.width}V${now.y + now.height}H${now.x}Z`}
              />
            </svg>
            <div
              className="absolute"
              style={{
                left: percent(now.x, all.width),
                top: percent(now.y, all.height),
                width: percent(now.width, all.width),
                height: percent(now.height, all.height),
              }}
            >
              <button
                type="button"
                aria-label={`${said.frame}, ${size}, at ${now.x}, ${now.y}`}
                onPointerDown={(event) => drag(event, null)}
                onKeyDown={(event) => keys(event, null)}
                className="absolute inset-0 cursor-move border border-white outline-none focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:outline-solid"
              />
              {!hideGrid && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 *:border-white/35"
                >
                  {Array.from({ length: 9 }, (_, index) => (
                    <span key={index} className={cn(index % 3 < 2 && "border-e", index < 6 && "border-b")} />
                  ))}
                </span>
              )}
              {corners4.map((corner) => {
                const [left, top] = [corner.endsWith("Left"), corner.startsWith("top")];
                return (
                  <button
                    key={corner}
                    type="button"
                    aria-label={`${said[corner]}, ${size}`}
                    onPointerDown={(event) => drag(event, corner)}
                    onKeyDown={(event) => keys(event, corner)}
                    className={cn(
                      "group/corner absolute grid size-7 -translate-1/2 place-items-center outline-none",
                      left ? "left-0" : "left-full",
                      top ? "top-0" : "top-full",
                      left === top ? "cursor-nwse-resize" : "cursor-nesw-resize",
                    )}
                  >
                    <span className="size-3 rounded-full border border-black/40 bg-white group-focus-visible/corner:outline-1 group-focus-visible/corner:outline-offset-2 group-focus-visible/corner:outline-white group-focus-visible/corner:outline-solid" />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
      <div className="mt-2.5 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
        {tools}
        <span role="status" className={cn("ms-auto text-(--btn-muted)", fact)}>
          {size && `${size} px`}
        </span>
      </div>
    </div>
  );
}
