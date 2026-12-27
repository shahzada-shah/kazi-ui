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
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { fact, line, useStill } from "./button-parts";
import { dress } from "./dress";
import { MinusIcon, PlusIcon, RefreshIcon } from "./signs";

export type ZoomBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The address of the picture. */
    src?: string;
    /** What it shows, for screen readers. */
    alt?: string;
    /** A larger one to look at up close. Left out, it is the same picture. */
    large?: string;
    /** Makes the picture itself larger, or shows a round glass over it. */
    mode?: "zoom" | "glass";
    /** The most it gets larger. */
    max?: number;
    /** How much larger a click makes it, and how strong the glass is. */
    step?: number;
    /** The shape of the frame, as `"4 / 3"`. */
    ratio?: string;
    /** How wide the glass is, in pixels. */
    glassSize?: number;
    /** Leaves out the buttons. The keys and the pointer still work. */
    hideControls?: boolean;
    /** Runs when it gets larger or smaller. */
    onZoomChange?: (zoom: number) => void;
    /** What the buttons are called. */
    labels?: Partial<typeof words>;
  };

const words = {
  larger: "Larger",
  smaller: "Smaller",
  reset: "As it was",
  hint: "Plus and minus change the size, 0 puts it back, and the arrow keys move over it.",
};
/** What is in view: how much larger, and the point in the middle, from 0 to 1. */
export type ZoomView = { zoom: number; x: number; y: number };
const START: ZoomView = { zoom: 1, x: 0.5, y: 0.5 };
const within = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
/** Never shows what lies beyond the edge. */
export const settle = ({ zoom, x, y }: ZoomView, max: number): ZoomView => {
  const size = within(Math.round(zoom * 100) / 100, 1, max);
  const edge = 0.5 / size;
  return { zoom: size, x: within(x, edge, 1 - edge), y: within(y, edge, 1 - edge) };
};
/** Another size, with the same point of the picture under the pointer. */
export const zoomAt = (from: ZoomView, zoom: number, px: number, py: number): ZoomView => ({
  zoom,
  x: from.x + (px - 0.5) / from.zoom - (px - 0.5) / zoom,
  y: from.y + (py - 0.5) / from.zoom - (py - 0.5) / zoom,
});

export type ZoomParts = {
  /** Beside the picture. It gets the point that is looked at, or nothing. */
  aside?: (spot: { x: number; y: number } | null) => ReactNode;
  /** Hears the pointers first, and says yes when it took them. */
  onPointer?: (event: PointerEvent<HTMLElement>, now: ZoomView, set: (next: ZoomView) => void) => boolean;
  className?: string;
};

export function ZoomBase({
  src,
  alt = "",
  large = src,
  mode = "zoom",
  max = 5,
  step = 2.5,
  ratio = "4 / 3",
  glassSize = 150,
  hideControls = false,
  onZoomChange,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: ZoomBaseProps & { parts?: ZoomParts }) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const hint = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(START);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [holding, setHolding] = useState(false);
  const [broken, setBroken] = useState(false);
  const glass = mode === "glass";
  const set = (next: ZoomView) => {
    const now = settle(next, max);
    setView(now);
    if (now.zoom !== view.zoom) onZoomChange?.(now.zoom);
  };
  const where = (event: { clientX: number; clientY: number }) => {
    const box = frame.current!.getBoundingClientRect();
    return {
      x: within((event.clientX - box.left) / (box.width || 1), 0, 1),
      y: within((event.clientY - box.top) / (box.height || 1), 0, 1),
    };
  };
  const keys = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (by && (glass || view.zoom > 1)) {
      const from = spot ?? { x: 0.5, y: 0.5 };
      if (glass)
        setSpot({
          x: within(Math.round((from.x + by[0] * 0.05) * 100) / 100, 0, 1),
          y: within(Math.round((from.y + by[1] * 0.05) * 100) / 100, 0, 1),
        });
      else set({ ...view, x: view.x + (by[0] * 0.15) / view.zoom, y: view.y + (by[1] * 0.15) / view.zoom });
    } else if (glass && event.key === "Escape" && spot) setSpot(null);
    else if (!glass && (event.key === "+" || event.key === "=")) set({ ...view, zoom: view.zoom + 0.5 });
    else if (!glass && event.key === "-") set({ ...view, zoom: view.zoom - 0.5 });
    else if (!glass && event.key === "0") set(START);
    else if (event.key === "Enter" || event.key === " ") {
      if (glass) setSpot(spot ? null : { x: 0.5, y: 0.5 });
      else set(view.zoom > 1 ? START : { ...view, zoom: step });
    } else return;
    event.preventDefault();
  };
  const press = (event: PointerEvent<HTMLElement>) => {
    if (parts?.onPointer?.(event, view, set) || event.button > 0) return;
    if (glass) return setSpot(where(event));
    const start = where(event);
    const from = view;
    const box = frame.current!.getBoundingClientRect();
    let moved = false;
    pull(event, {
      move: (x, y) => {
        if (from.zoom === 1 || (!moved && Math.hypot(x, y) < 4)) return;
        moved = true;
        setHolding(true);
        setView(
          settle(
            { zoom: from.zoom, x: from.x - x / box.width / from.zoom, y: from.y - y / box.height / from.zoom },
            max,
          ),
        );
      },
      end: (x, y, done) => {
        setHolding(false);
        // A press that did not move goes closer, or back.
        if (done && !moved && Math.hypot(x, y) < 8) set(from.zoom > 1 ? START : zoomAt(from, step, start.x, start.y));
      },
    });
  };
  const looked = parts?.aside ? spot : null;
  return (
    <div {...props} {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm", parts?.className)}>
      <div className="relative min-w-0">
        <div
          ref={frame}
          role="group"
          aria-label={alt || "Picture"}
          aria-roledescription="picture to look at closely"
          aria-describedby={hint}
          tabIndex={0}
          onKeyDown={keys}
          onPointerDown={press}
          onPointerMove={(event) => (glass || parts?.aside) && event.pointerType !== "touch" && setSpot(where(event))}
          onPointerLeave={(event) => event.pointerType !== "touch" && setSpot(null)}
          onBlur={() => setSpot(null)}
          dir="ltr"
          className={cn(
            "relative w-full overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) select-none",
            line,
            glass
              ? "cursor-crosshair"
              : view.zoom > 1
                ? cn("touch-none", holding ? "cursor-grabbing" : "cursor-grab")
                : "cursor-zoom-in",
            glass && "touch-pan-y",
          )}
          style={{ aspectRatio: ratio }}
        >
          {src && !broken ? (
            <img
              src={view.zoom > 1 ? large : src}
              alt={alt}
              draggable={false}
              onError={() => setBroken(true)}
              className={cn(
                "absolute inset-0 size-full origin-top-left object-cover",
                !still && !holding && "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{
                transform: `translate(${(0.5 - view.x * view.zoom) * 100}%, ${(0.5 - view.y * view.zoom) * 100}%) scale(${view.zoom})`,
              }}
            />
          ) : (
            <p
              role={broken ? "alert" : undefined}
              className="grid h-full place-items-center px-4 text-center text-(--btn-muted)"
            >
              {broken ? "This picture did not load." : "No picture yet"}
            </p>
          )}
          {src && !broken && glass && spot && (
            <span
              aria-hidden
              data-glass=""
              className="pointer-events-none absolute -translate-1/2 overflow-clip rounded-full border-2 border-(--btn-panel) bg-(--btn-soft) outline outline-(--btn-faint)"
              style={{ width: glassSize, height: glassSize, left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
            >
              <Enlarged src={large!} spot={spot} zoom={step} frame={frame} size={glassSize} />
            </span>
          )}
          {looked && (
            <span
              aria-hidden
              data-region=""
              className="pointer-events-none absolute border border-white bg-white/15 outline outline-black/30"
              style={{
                width: `${100 / step}%`,
                height: `${100 / step}%`,
                left: `${within(looked.x - 0.5 / step, 0, 1 - 1 / step) * 100}%`,
                top: `${within(looked.y - 0.5 / step, 0, 1 - 1 / step) * 100}%`,
              }}
            />
          )}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)"
          />
        </div>
        {!glass && !hideControls && src && !broken && (
          <div className="mt-2 flex items-center gap-0.5">
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<MinusIcon />}
              aria-label={say.smaller}
              disabled={view.zoom <= 1}
              onClick={() => set({ ...view, zoom: view.zoom - 0.5 })}
            />
            <span role="status" className={cn("w-[5ch] text-center text-(--btn-muted)", fact)}>
              {Math.round(view.zoom * 100)}%
            </span>
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<PlusIcon />}
              aria-label={say.larger}
              disabled={view.zoom >= max}
              onClick={() => set({ ...view, zoom: view.zoom + 0.5 })}
            />
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<RefreshIcon />}
              aria-label={say.reset}
              disabled={view.zoom === 1}
              onClick={() => set(START)}
            />
          </div>
        )}
      </div>
      <span id={hint} hidden>
        {say.hint}
      </span>
      {parts?.aside?.(spot)}
    </div>
  );
}

/** The part of a picture around one spot, in a glass of its own. */
function Enlarged({
  src,
  spot,
  zoom,
  frame,
  size,
}: {
  src: string;
  spot: { x: number; y: number };
  zoom: number;
  frame: React.RefObject<HTMLDivElement | null>;
  size: number;
}) {
  const measure = (image: HTMLImageElement | null) => {
    const box = frame.current;
    if (!image || !box) return;
    // As large as the whole frame would be, so the glass shows what is under it.
    const [width, height] = [box.clientWidth * zoom, box.clientHeight * zoom];
    Object.assign(image.style, {
      width: `${width}px`,
      height: `${height}px`,
      translate: `${size / 2 - 2 - spot.x * width}px ${size / 2 - 2 - spot.y * height}px`,
    });
  };
  return <img ref={measure} src={src} alt="" className="block max-w-none object-cover" />;
}
