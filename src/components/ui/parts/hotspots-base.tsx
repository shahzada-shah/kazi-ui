"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Popover } from "../popover";
import { dress } from "./dress";

export type Hotspot = {
  id: string;
  /** Where it is, in percent from the left. */
  x: number;
  /** Where it is, in percent from the top. */
  y: number;
  /** What is there. */
  title: string;
  /** More about it. */
  content?: ReactNode;
  /** A sign in place of its number. */
  icon?: ReactNode;
};
export type HotspotsBaseProps<Spot extends Hotspot = Hotspot> = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** The address of the picture. */
    src?: string;
    /** What the whole picture shows, for screen readers. */
    alt?: string;
    /** Something of your own in place of a picture, such as a drawing. */
    children?: ReactNode;
    /** The places on it. */
    spots?: readonly Spot[];
    /** The one that is open, when you keep it yourself. */
    open?: string | null;
    /** The one that is open at the start. */
    defaultOpen?: string | null;
    /** Runs when another one is opened, or closed. */
    onOpenChange?: (id: string | null) => void;
    /** The shape of the picture, as `"16 / 9"`. Left out, it is as high as it is. */
    ratio?: string;
    /** A line under the picture. */
    caption?: ReactNode;
    /** What the places are, for screen readers. */
    label?: string;
  };

const NONE: readonly never[] = [];

export type HotspotsParts<Spot extends Hotspot> = {
  /** Beside the picture. */
  aside?: (open: string | null, set: (id: string | null) => void) => ReactNode;
  /** Over the picture and under the pins. */
  under?: ReactNode;
  /** Adds to a pin. */
  pin?: (spot: Spot) => {
    onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
    className?: string;
    "aria-describedby"?: string;
  };
  /** What is in the panel of a pin, in place of its words. */
  content?: (spot: Spot, close: () => void) => ReactNode;
  className?: string;
};

export function HotspotsBase<Spot extends Hotspot = Hotspot>({
  src,
  alt = "",
  children,
  spots = NONE,
  open: given,
  defaultOpen = null,
  onOpenChange,
  ratio,
  caption,
  label = "Places in this picture",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: HotspotsBaseProps<Spot> & { parts?: HotspotsParts<Spot> }) {
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useState(defaultOpen);
  const [stop, setStop] = useState<string | null>(null);
  const open = given === undefined ? kept : given;
  const set = (id: string | null) => {
    setKept(id);
    onOpenChange?.(id);
  };
  const reached = spots.some(({ id }) => id === stop) ? stop : spots[0]?.id;
  const inside = parts?.className;
  return (
    <figure {...props} {...dress({ ...looks, className, style }, "m-0 w-full min-w-0 text-start text-sm", inside)}>
      <div className="min-w-0">
        {/* Left to right on every page: the places are measured from the left. */}
        <div dir="ltr" data-area="" className="relative isolate w-full" style={{ aspectRatio: ratio }}>
          <div className="size-full overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft)">
            {children ??
              (src ? (
                <img src={src} alt={alt} draggable={false} className="block size-full object-cover" />
              ) : (
                <p className="grid min-h-40 place-items-center text-(--btn-muted)">No picture yet</p>
              ))}
          </div>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line)"
          />
          {parts?.under}
          <ol
            ref={onScreen}
            role="list"
            aria-label={label}
            className="kazi-list m-0 list-none p-0"
            onKeyDown={(event) => {
              // Only from a pin. In its panel the arrow keys do what they always do.
              if (!(event.target as HTMLElement).matches("[data-item]") || event.defaultPrevented) return;
              const next = rove(event);
              if (!next) return;
              setStop(next);
              if (open !== null) set(next);
            }}
          >
            {spots.map((spot, index) => {
              const added = parts?.pin?.(spot);
              const on = spot.id === open;
              return (
                <li
                  key={spot.id}
                  className="absolute -translate-1/2"
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, zIndex: on ? 2 : 1 }}
                >
                  <Popover
                    {...looks}
                    align="center"
                    title={parts?.content ? undefined : spot.title}
                    label={spot.title}
                    className="w-60"
                    open={on}
                    onOpenChange={(next) => (next ? set(spot.id) : on && set(null))}
                    content={(close) => parts?.content?.(spot, close) ?? spot.content}
                  >
                    <button
                      type="button"
                      data-item={spot.id}
                      tabIndex={spot.id === reached ? 0 : -1}
                      aria-label={`${index + 1}. ${spot.title}`}
                      {...added}
                      onFocus={() => setStop(spot.id)}
                      className={cn(
                        "grid size-7 cursor-pointer place-items-center rounded-full border border-white/80 bg-black/70 font-mono text-[0.75rem] font-medium text-white tabular-nums outline-offset-2 transition-[background-color,color,scale] duration-150 after:absolute after:-inset-1.5 hover:scale-110 focus-visible:outline-1 focus-visible:outline-white focus-visible:outline-solid aria-expanded:bg-white aria-expanded:text-black motion-reduce:hover:scale-100 [&_svg]:size-3.5",
                        added?.className,
                      )}
                    >
                      {spot.icon ?? index + 1}
                    </button>
                  </Popover>
                </li>
              );
            })}
          </ol>
        </div>
        {caption && (
          <figcaption className="mt-2 text-[0.8125rem] leading-snug text-(--btn-muted)">{caption}</figcaption>
        )}
      </div>
      {parts?.aside?.(open, set)}
    </figure>
  );
}
