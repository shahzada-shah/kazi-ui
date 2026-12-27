"use client";

import { useEffect, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, Swap } from "./button-parts";
import { filmTool } from "./media-parts";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "./signs";
import { dress } from "./dress";

export type Story = {
  /** What it is about. It stands on it and names it for screen readers. */
  title: string;
  /** A line under it. */
  detail?: ReactNode;
  /** The picture: its address, or an element of your own that fills it. */
  image?: ReactNode;
  /** What the picture shows, when the title does not say it. */
  alt?: string;
  /** How long it shows, in seconds. */
  seconds?: number;
};

export type StoriesBaseProps = Omit<ComponentProps<"section">, "children" | "defaultValue"> &
  Look & {
    /** The pictures, with the words on each. */
    stories?: readonly Story[];
    /** What they are about, for screen readers. */
    label?: string;
    /** The one that shows, from 0, when you keep that yourself. */
    value?: number;
    /** The one it starts with, counted from 0. */
    defaultValue?: number;
    /** Called with the one that is shown, counted from 0. */
    onValueChange?: (story: number) => void;
    /** Runs when the last one is over. */
    onEnd?: () => void;
    /** Their shape, such as `9 / 16`. */
    ratio?: string;
    /** How long each one shows, in seconds, when it does not say so itself. */
    seconds?: number;
  };

const NONE: readonly Story[] = [];
const TICK = 100;

export function StoriesBase({
  stories = NONE,
  label = "Stories",
  value,
  defaultValue = 0,
  onValueChange,
  onEnd,
  ratio = "9 / 16",
  seconds = 5,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  held = false,
  hold,
  ...props
}: StoriesBaseProps & {
  /** Waits while it is on. */
  held?: boolean;
  /** Adds to the picture. It hears whether it plays. */
  hold?: (playing: boolean) => ComponentProps<"div">;
}) {
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const at = Math.max(0, Math.min(kept, stories.length - 1));
  // Nothing plays until someone asks for it.
  const [on, setOn] = useState(false);
  const [gone, setGone] = useState(0);
  const story = stories[at];
  const long = (story?.seconds ?? seconds) * 1000;
  const go = (to: number) => {
    if (to < 0 || to >= stories.length) return;
    setGone(0);
    setKept(to);
  };
  const last = at === stories.length - 1;
  useEffect(() => {
    if (!on || held) return;
    const timer = setTimeout(() => {
      if (gone + TICK < long) return setGone(gone + TICK);
      if (last) {
        setGone(long);
        setOn(false);
        return onEnd?.();
      }
      setGone(0);
      setKept(at + 1);
    }, TICK);
    return () => clearTimeout(timer);
  });
  function keys(event: KeyboardEvent<HTMLElement>) {
    if (!/^Arrow(Left|Right)$/.test(event.key)) return;
    event.preventDefault();
    go(
      at + (event.key === "ArrowRight" ? 1 : -1) * (getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1),
    );
  }
  const more = hold?.(on);
  const tool = { size: "small", variant: "quiet", theme: "dark", corners } as const;
  return (
    <section
      aria-label={label}
      aria-roledescription="stories"
      {...props}
      onKeyDown={keys}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative isolate w-full max-w-80 min-w-0 overflow-clip rounded-[min(1rem,var(--btn-corner))] bg-black text-start text-sm text-white",
      )}
    >
      <div
        {...more}
        className={cn("relative select-none", more?.className)}
        style={{ aspectRatio: ratio, ...more?.style }}
      >
        {!story && <p className="absolute inset-0 grid place-items-center text-white/70">No stories yet</p>}
        {story?.image && (
          <div key={at} className="absolute inset-0 [&>*]:block [&>*]:size-full [&>*]:object-cover">
            {typeof story.image === "string" ? (
              <img src={story.image} alt={story.alt ?? ""} draggable={false} />
            ) : (
              story.image
            )}
          </div>
        )}
        {story && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/50 via-transparent via-35% to-black/70"
          />
        )}
      </div>
      {story && (
        <>
          <div className="absolute inset-x-3 top-3">
            <div aria-hidden className="flex gap-1">
              {stories.map((_, index) => (
                <span key={index} className="h-0.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/30">
                  <span
                    className="block h-full bg-white"
                    style={{
                      width: `${index < at ? 100 : index > at ? 0 : Math.min(100, (gone / long) * 100)}%`,
                      transition: index === at && gone > 0 ? `width ${TICK}ms linear` : "none",
                    }}
                  />
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center">
              <span className={cn("me-auto text-white/80", fact)}>
                {at + 1} / {stories.length}
              </span>
              <Button
                {...tool}
                className={filmTool}
                icon={
                  <Swap
                    on={on}
                    still={motion === "none"}
                    off={<PlayIcon variant="solid" />}
                    over={<PauseIcon variant="solid" />}
                  />
                }
                aria-label={on ? "Pause" : "Play"}
                onClick={() => {
                  if (!on && last && gone >= long) go(0);
                  setOn(!on);
                }}
              />
            </div>
          </div>
          <div className="absolute inset-x-3 bottom-3 flex items-end gap-2">
            <div
              role="group"
              aria-roledescription="story"
              aria-label={`${at + 1} of ${stories.length}`}
              aria-live={on ? "off" : "polite"}
              className="min-w-0 flex-1 pb-1 ps-1"
            >
              <p className="text-base leading-snug font-semibold text-pretty">{story.title}</p>
              {story.detail && <p className="mt-1 leading-normal text-pretty text-white/80">{story.detail}</p>}
            </div>
            <Button
              {...tool}
              className={filmTool}
              icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
              aria-label="Previous"
              disabled={at === 0}
              onClick={() => go(at - 1)}
            />
            <Button
              {...tool}
              className={filmTool}
              icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
              aria-label="Next"
              disabled={last}
              onClick={() => go(at + 1)}
            />
          </div>
        </>
      )}
    </section>
  );
}
