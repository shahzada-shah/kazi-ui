"use client";

import { useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { Button } from "../button";
import { fact, lineInside, useStill } from "./button-parts";
import { dress } from "./dress";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";

export type Cover = {
  id: string;
  /** What it is called. */
  title: string;
  /** A quieter line under it. */
  detail?: ReactNode;
  /** The address of its picture. */
  image?: string;
  /** Anything you draw yourself, in place of a picture. */
  content?: ReactNode;
};
export type CoverflowBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The covers, in order. */
    covers?: readonly Cover[];
    /** What they are, for screen readers. */
    label?: string;
    /** The one in front, from 0, when you keep it yourself. */
    value?: number;
    /** The one in front at the start. */
    defaultValue?: number;
    /** Runs with the one that comes to the front. */
    onValueChange?: (index: number) => void;
    /** Runs with the one in front when someone presses it. */
    onOpen?: (cover: Cover) => void;
    /** How wide a cover is, in pixels. */
    coverWidth?: number;
    /** The shape of a cover, such as `3 / 4`. */
    ratio?: string;
    /** How far the ones at the side turn away, in degrees. */
    turn?: number;
    /** How long a step takes, in milliseconds. */
    speed?: number;
    /** What the two buttons are called. */
    labels?: { previous?: string; next?: string };
  };

const NONE: readonly Cover[] = [];

export function CoverflowBase({
  covers = NONE,
  label = "Covers",
  value,
  defaultValue = 0,
  onValueChange,
  onOpen,
  coverWidth = 180,
  ratio = "1 / 1",
  turn = 52,
  speed = 420,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  face,
  onStep,
  openLabel,
  ...props
}: CoverflowBaseProps & {
  /** Draws what stands in the place of the cover in front. */
  face?: (cover: Cover, front: ReactNode, isFront: boolean, still: boolean) => ReactNode;
  /** Runs when another comes to the front. */
  onStep?: () => void;
  /** What a press on the one in front does, for screen readers. */
  openLabel?: (cover: Cover) => string | undefined;
}) {
  const still = useStill(motion);
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const at = Math.max(0, Math.min(covers.length - 1, kept));
  const [drag, setDrag] = useState<number | null>(null);
  const moved = useRef(false);
  const go = (index: number) => {
    const next = Math.max(0, Math.min(covers.length - 1, index));
    if (next === at) return;
    setKept(next);
    onStep?.();
  };
  function hold(event: PointerEvent<HTMLElement>) {
    moved.current = false;
    const width = coverWidth * 0.62;
    const cover = (event.target as Element).closest("button");
    pull(event, {
      move(x) {
        if (Math.abs(x) > 5) moved.current = true;
        // Past the ends it gives only a little.
        const free = at - x / width;
        const most = covers.length - 1;
        setDrag(free < 0 ? free * 0.25 : free > most ? most + (free - most) * 0.25 : free);
      },
      end(x, _, done) {
        setDrag(null);
        if (done && moved.current) go(Math.round(at - x / width));
        // While it follows the pointer, the browser sends the press to the whole row and not to the cover.
        else if (done) cover?.click();
      },
    });
  }
  function keys(event: KeyboardEvent<HTMLElement>) {
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: covers.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  }
  const middle = drag ?? at;
  const now = covers[Math.max(0, Math.min(covers.length - 1, Math.round(middle)))];
  const looks = { accent, theme, motion, corners };
  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, "w-full min-w-0 text-center text-sm")}
    >
      {/* The covers stand in a room, and each goes to its place by how far it is from the front. */}
      <div
        dir="ltr"
        onPointerDown={hold}
        onKeyDown={keys}
        className="relative flex touch-pan-y items-center justify-center overflow-hidden py-4 select-none"
        style={{ perspective: 900 }}
      >
        <span aria-hidden className="invisible block" style={{ width: coverWidth, aspectRatio: ratio }} />
        {covers.map((cover, index) => {
          const far = index - middle;
          if (Math.abs(far) > 5) return null;
          const near = Math.max(-1, Math.min(1, far));
          const rest = far - near;
          const front = index === at && drag === null;
          const picture = cover.image ? (
            <img
              src={cover.image}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center overflow-hidden bg-(--btn-shell) p-4 text-(--btn-text)">
              {cover.content ?? cover.title}
            </span>
          );
          return (
            <button
              key={cover.id}
              type="button"
              tabIndex={index === at ? 0 : -1}
              aria-hidden={index !== at || undefined}
              aria-label={openLabel ? openLabel(cover) : cover.title}
              onClick={(event) => {
                // A press of the pointer comes from above, once it is clear that it is no drag.
                if (event.detail > 0) return;
                if (index === at) onOpen?.(cover);
                else go(index);
              }}
              className={cn(
                "absolute cursor-default rounded-[min(0.625rem,var(--btn-corner))] [transform-style:preserve-3d]",
                !still && drag === null && "transition-transform ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{
                width: coverWidth,
                aspectRatio: ratio,
                transitionDuration: `${speed}ms`,
                zIndex: 100 - Math.round(Math.abs(far) * 10),
                transform: `translateX(${(near * 0.78 + rest * 0.3) * coverWidth}px) translateZ(${-Math.abs(near) * coverWidth * 0.6}px) rotateY(${-near * turn}deg)`,
              }}
            >
              {(face ?? ((_, each) => each))(
                cover,
                <span
                  className={cn(
                    "absolute inset-0 block overflow-hidden rounded-[inherit] border border-(--btn-line) bg-(--btn-panel)",
                    lineInside,
                  )}
                >
                  {picture}
                  <span
                    aria-hidden
                    className={cn("absolute inset-0 bg-(--btn-panel)", !still && drag === null && "transition-opacity")}
                    style={{ opacity: Math.min(0.62, Math.abs(far) * 0.32), transitionDuration: `${speed}ms` }}
                  />
                </span>,
                front,
                still,
              )}
            </button>
          );
        })}
      </div>
      <div className="mx-auto mt-1 flex max-w-sm items-center gap-3">
        <Button
          {...looks}
          size="small"
          variant="quiet"
          icon={<ChevronLeftIcon />}
          aria-label={labels?.previous ?? "Previous"}
          disabled={at === 0}
          onClick={() => go(at - 1)}
        />
        <div aria-live="polite" className="min-w-0 flex-1">
          <p className="truncate font-medium">{now?.title ?? "Nothing here yet"}</p>
          <p className="truncate text-[0.8125rem] text-(--btn-muted)">
            {now?.detail ?? <span className={fact}>{covers.length ? `${at + 1} of ${covers.length}` : ""}</span>}
          </p>
        </div>
        <Button
          {...looks}
          size="small"
          variant="quiet"
          icon={<ChevronRightIcon />}
          aria-label={labels?.next ?? "Next"}
          disabled={at >= covers.length - 1}
          onClick={() => go(at + 1)}
        />
      </div>
    </div>
  );
}
