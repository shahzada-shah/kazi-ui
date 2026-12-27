"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type ExpandableTextProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The text: words, or paragraphs. */
    children?: ReactNode;
    /** How many lines show before the rest is cut. */
    lines?: number;
    /** Whether all of it shows, when you keep that yourself. */
    open?: boolean;
    /** Whether all of it shows at the start. */
    defaultOpen?: boolean;
    /** Runs when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** What the button says. */
    labels?: { more?: string; less?: string };
  };

/** A long text that starts short. The button is only there when something is cut. */
export function ExpandableText({
  children,
  lines = 3,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ExpandableTextProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const [shown, setShown] = useKept(open, defaultOpen, onOpenChange);
  const [tall, setTall] = useState<{ all: number; few: number } | null>(null);
  useEffect(() => {
    const [element, text] = [box.current, inside.current];
    if (!element || !text) return;
    const measure = () => {
      const row = parseFloat(getComputedStyle(text).lineHeight) || 24;
      const all = text.scrollHeight;
      setTall((last) => (last?.all === all && last.few === row * lines ? last : { all, few: row * lines }));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(text);
    return () => watch.disconnect();
  }, [lines]);
  const cut = tall !== null && tall.all > tall.few + 2;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid w-full min-w-0 justify-items-start gap-2 text-sm leading-relaxed text-pretty text-start",
      )}
    >
      <div
        ref={box}
        id={id}
        // A link that is out of sight, and gets the keyboard, opens the rest.
        onFocus={(event) => {
          if (
            !shown &&
            cut &&
            event.target.getBoundingClientRect().bottom > event.currentTarget.getBoundingClientRect().bottom
          )
            setShown(true);
        }}
        className={cn(
          "w-full min-w-0 overflow-hidden",
          !still && "transition-[max-height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          !shown && cut && "[mask-image:linear-gradient(to_bottom,#000_calc(100%-1.6em),transparent)]",
        )}
        style={{ maxHeight: shown ? tall?.all : tall ? tall.few : `${lines * 1.625}em` }}
      >
        <div ref={inside} className="grid gap-3">
          {children}
        </div>
      </div>
      {cut && (
        <button
          type="button"
          aria-expanded={shown}
          aria-controls={id}
          onClick={() => setShown(!shown)}
          className={cn(
            "cursor-pointer rounded-[min(0.25rem,var(--btn-corner))] font-medium underline decoration-(--btn-faint) underline-offset-4 transition-colors duration-150 hover:decoration-current",
            line,
          )}
        >
          {shown ? (labels?.less ?? "Show less") : (labels?.more ?? "Show more")}
        </button>
      )}
    </div>
  );
}
