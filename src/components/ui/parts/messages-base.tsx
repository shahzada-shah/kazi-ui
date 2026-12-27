"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { lineInside, useStill } from "./button-parts";
import { ArrowDownIcon } from "./signs";
import { dress } from "./dress";

export type MessagesBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The messages. Give it a height, or put it in something that has one. */
    children?: ReactNode;
    /** What it is, for screen readers. */
    label?: string;
    /** What the button at the end says. */
    jumpLabel?: string;
    /** Runs when someone leaves the end, or is back there. */
    onFollowChange?: (following: boolean) => void;
  };

export function MessagesBase({
  children,
  label = "Messages",
  jumpLabel = "Jump to latest",
  onFollowChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  badge,
  ...props
}: MessagesBaseProps & {
  /** Stands on the button. */
  badge?: ReactNode;
}) {
  const area = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const follows = useRef(true);
  const last = useRef(0);
  const still = useStill(motion);
  const [away, setAway] = useState(false);
  const turn = (following: boolean) => {
    if (follows.current === following) return;
    follows.current = following;
    setAway(!following);
    onFollowChange?.(following);
  };
  // It keeps the end in view while the messages grow, until someone scrolls up.
  useEffect(() => {
    const element = area.current;
    if (!element) return;
    const end = () => {
      if (follows.current) element.scrollTop = element.scrollHeight;
    };
    end();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(end);
    watch.observe(element);
    watch.observe(inner.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative flex min-h-0 w-full min-w-0 flex-col text-start text-sm",
      )}
    >
      <div
        ref={area}
        role="log"
        aria-label={label}
        tabIndex={0}
        onScroll={(event) => {
          const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
          const up = scrollTop < last.current;
          last.current = scrollTop;
          if (scrollHeight - scrollTop - clientHeight < 24) turn(true);
          // Only going up leaves the end. On the way down to it, it keeps following.
          else if (up) turn(false);
        }}
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] [scrollbar-width:thin]",
          lineInside,
        )}
      >
        <div ref={inner} className="p-4">
          {children}
        </div>
      </div>
      <div
        inert={!away}
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center",
          !still && "transition-[opacity,translate] duration-200",
          away ? "opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <Button
          {...{ accent, theme, motion, corners }}
          size="small"
          variant="outline"
          className="pointer-events-auto bg-(--btn-panel)!"
          icon={<ArrowDownIcon />}
          onClick={() => {
            const element = area.current;
            if (!element) return;
            turn(true);
            element.focus({ preventScroll: true });
            element.scrollTo?.({ top: element.scrollHeight, behavior: still ? "auto" : "smooth" });
          }}
        >
          {jumpLabel}
          {badge}
        </Button>
      </div>
    </div>
  );
}
