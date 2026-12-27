"use client";

import { useEffect, useId, useRef, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { Button } from "../button";
import { fact, lineInside, useStill } from "./button-parts";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";
import { dress } from "./dress";

export type PreviewItem = {
  id: string;
  /** The address of the picture. */
  src: string;
  /** What it shows. */
  alt: string;
  /** A smaller one for the strip. */
  small?: string;
  caption?: string;
};

export type RailBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The pictures, in order. */
    items?: readonly PreviewItem[];
    /** The one that shows large, by its id, when you keep it yourself. */
    value?: string;
    /** The one that shows at the start. */
    defaultValue?: string;
    /** Called with the id of the one that is shown. */
    onValueChange?: (id: string) => void;
    /** The shape of the large one. */
    ratio?: string;
    /** The strip stands under it, or at its start. */
    side?: "bottom" | "start";
    /** What the pictures are, for screen readers. */
    label?: string;
  };

const NONE: readonly PreviewItem[] = [];

export function RailBase({
  items = NONE,
  value,
  defaultValue,
  onValueChange,
  ratio = "4 / 3",
  side = "bottom",
  label = "Pictures",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  onGrab,
  onStep,
  held,
  hint,
  ...props
}: RailBaseProps & {
  /** A press on a small one. */
  onGrab?: (event: PointerEvent<HTMLButtonElement>, index: number) => void;
  /** A key on a small one. True when it did something with it. */
  onStep?: (event: KeyboardEvent<HTMLButtonElement>, index: number) => boolean;
  /** The one in the hand. */
  held?: string | null;
  hint?: string;
}) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const id = useId();
  const strip = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useKept<string | undefined>(
    value,
    defaultValue ?? items[0]?.id,
    (next) => next !== undefined && onValueChange?.(next),
  );
  const at = Math.max(
    0,
    items.findIndex(({ id }) => id === picked),
  );
  const now = items[at];
  const start = side === "start";
  // The current one stays in view in the strip, without moving the page.
  useEffect(() => {
    const box = strip.current;
    const small = box?.children[at] as HTMLElement | undefined;
    if (!box || !small) return;
    const to = start
      ? { top: small.offsetTop - (box.clientHeight - small.offsetHeight) / 2 }
      : { left: small.offsetLeft - (box.clientWidth - small.offsetWidth) / 2 };
    box.scrollTo?.({ ...to, behavior: still ? "auto" : "smooth" });
  }, [at, start, still]);
  const go = (to: number, focus = false) => {
    const next = items[to];
    if (!next) return;
    setPicked(next.id);
    if (focus) (strip.current?.children[to] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  if (!now) return <div {...props} {...dress({ ...looks, className, style })} />;
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        "flex w-full min-w-0 gap-3 text-start text-sm",
        start ? "flex-row-reverse" : "flex-col",
      )}
    >
      <figure className="min-w-0 flex-1">
        <div
          className="group/view relative overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft)"
          style={{ aspectRatio: ratio }}
        >
          <img
            key={now.id}
            src={now.src}
            alt={now.alt}
            className={cn("size-full object-cover", !still && "transition-opacity duration-200 starting:opacity-0")}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)"
          />
          {items.length > 1 && (
            <div className="absolute end-3 bottom-3 flex gap-1.5">
              <Button
                {...looks}
                size="small"
                variant="outline"
                className="bg-(--btn-panel)!"
                icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
                aria-label="Picture before"
                disabled={at === 0}
                onClick={() => go(at - 1)}
              />
              <Button
                {...looks}
                size="small"
                variant="outline"
                className="bg-(--btn-panel)!"
                icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
                aria-label="Next picture"
                disabled={at === items.length - 1}
                onClick={() => go(at + 1)}
              />
            </div>
          )}
        </div>
        <figcaption aria-live="polite" className="flex items-baseline gap-3 pt-2 text-[0.8125rem] text-(--btn-muted)">
          <span className="min-w-0 flex-1 truncate">{now.caption}</span>
          <span className={cn("shrink-0", fact)}>
            {at + 1} / {items.length}
          </span>
        </figcaption>
      </figure>
      <div
        ref={strip}
        role="group"
        aria-label={`${label}: all`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn(
          "relative flex gap-2 [scrollbar-width:none]",
          start ? "w-16 shrink-0 flex-col overflow-y-auto [contain:size]" : "overflow-x-auto [contain:inline-size]",
        )}
      >
        {items.map(({ id: own, src, small, alt }, index) => (
          <button
            key={own}
            type="button"
            data-id={own}
            tabIndex={index === at ? 0 : -1}
            aria-label={`${index + 1}: ${alt}`}
            aria-current={index === at || undefined}
            onClick={() => go(index)}
            onPointerDown={(event) => onGrab?.(event, index)}
            onKeyDown={(event) => {
              if (onStep?.(event, index)) return;
              const way = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
              const to = {
                ArrowRight: index + way,
                ArrowLeft: index - way,
                ArrowDown: index + 1,
                ArrowUp: index - 1,
                Home: 0,
                End: items.length - 1,
              }[event.key];
              if (to === undefined || event.altKey) return;
              event.preventDefault();
              go(to, true);
            }}
            className={cn(
              "relative h-12 w-16 shrink-0 cursor-pointer overflow-clip rounded-[min(0.5rem,var(--btn-corner))] border transition-[opacity,border-color] duration-150",
              index === at ? "border-2 border-(--btn-tone)" : "border-(--btn-line) opacity-60 hover:opacity-100",
              held === own && "z-1 opacity-100 outline-1 outline-(--btn-tone) outline-dashed",
              lineInside,
            )}
          >
            <img src={small ?? src} alt="" draggable={false} className="size-full object-cover" />
          </button>
        ))}
      </div>
      {hint && (
        <span id={`${id}-hint`} className="sr-only">
          {hint}
        </span>
      )}
    </div>
  );
}
