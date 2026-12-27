"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { lineInside, Spinner, useStill } from "./button-parts";
import { RefreshIcon } from "./signs";
import { dress } from "./dress";

export type RefreshBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Gets what is new. It says that it is busy until the promise is done. */
    onRefresh?: () => Promise<unknown> | void;
    /** What is refreshed. It scrolls inside when you give it a height. */
    children?: ReactNode;
    /** What it is, for screen readers. */
    label?: string;
    /** What it says. */
    labels?: { button?: string; pull?: string; ready?: string; busy?: string; done?: string; failed?: string };
  };

/** How far a finger goes before it counts. */
const FAR = 64;

export function RefreshBase({
  onRefresh,
  children,
  label = "List",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  note,
  ...props
}: RefreshBaseProps & {
  /** Stands beside the button. */
  note?: (state: "still" | "busy" | "done" | "failed") => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const [far, setFar] = useState(0);
  const [held, setHeld] = useState(false);
  const [state, setState] = useState<"still" | "busy" | "done" | "failed">("still");
  const busy = state === "busy";
  async function run() {
    if (busy) return;
    setState("busy");
    try {
      await onRefresh?.();
      setState("done");
    } catch {
      setState("failed");
    }
  }
  const go = useRef(run);
  useEffect(() => void (go.current = run));

  // A finger that pulls down at the top belongs to us. Everything else is a normal scroll.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let from: number | null = null;
    let now = 0;
    const start = (event: TouchEvent) => {
      from = element.scrollTop <= 0 && event.touches.length === 1 ? event.touches[0].clientY : null;
      now = 0;
    };
    const move = (event: TouchEvent) => {
      if (from === null) return;
      const by = event.touches[0].clientY - from;
      if (by <= 0 && now === 0) return void (by < -4 && (from = null));
      event.preventDefault();
      // It gets heavier the farther it goes.
      now = Math.max(0, FAR * 1.6 * (1 - Math.exp(-by / (FAR * 1.9))));
      setHeld(true);
      setFar(now);
    };
    const end = () => {
      if (now >= FAR) go.current();
      from = null;
      now = 0;
      setHeld(false);
      setFar(0);
    };
    element.addEventListener("touchstart", start, { passive: true });
    element.addEventListener("touchmove", move, { passive: false });
    element.addEventListener("touchend", end);
    element.addEventListener("touchcancel", end);
    return () => {
      element.removeEventListener("touchstart", start);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("touchend", end);
      element.removeEventListener("touchcancel", end);
    };
  }, []);

  const ready = far >= FAR;
  const words = {
    still: "",
    busy: labels?.busy ?? "Refreshing",
    done: labels?.done ?? "It is up to date",
    failed: labels?.failed ?? "This did not refresh. Try again.",
  }[state];
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 flex-col text-start text-sm",
      )}
    >
      <div className="flex min-h-8 shrink-0 items-center justify-end gap-2 pb-2">
        <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-(--btn-muted)">
          {state === "failed" ? <span className="text-(--btn-red)">{words}</span> : note?.(state)}
        </span>
        <Button size="small" variant="quiet" icon={<RefreshIcon />} busy={busy} onClick={run}>
          {labels?.button ?? "Refresh"}
        </Button>
      </div>
      <div
        ref={box}
        role="region"
        aria-label={label}
        aria-busy={busy}
        tabIndex={0}
        className={cn(
          "relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain rounded-[min(0.75rem,var(--btn-corner))] [scrollbar-width:thin]",
          lineInside,
        )}
      >
        <div aria-hidden className="absolute inset-x-0 top-0 flex h-0 justify-center overflow-visible">
          <span
            className="flex h-8 items-center gap-2 text-[0.8125rem] whitespace-nowrap text-(--btn-muted) [&_svg]:size-4"
            style={{ opacity: busy && !held ? 0 : Math.min(1, far / FAR), translate: `0 ${far / 2 - 16}px` }}
          >
            {busy ? (
              <Spinner />
            ) : (
              <RefreshIcon className={cn(!still && "transition-[rotate] duration-200", ready && "rotate-180")} />
            )}
            {ready ? (labels?.ready ?? "Let go to refresh") : (labels?.pull ?? "Pull to refresh")}
          </span>
        </div>
        <div
          className={cn(!held && !still && "transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]")}
          style={{ translate: far ? `0 ${far}px` : undefined }}
        >
          {children}
        </div>
      </div>
      <span role="status" className="sr-only">
        {words}
      </span>
    </div>
  );
}
