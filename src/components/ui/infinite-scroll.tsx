"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { lineInside } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { Spinner } from "./spinner";

export type InfiniteScrollProps = Omit<ComponentProps<"div">, "children" | "onLoad"> &
  Look & {
    /** What is there so far, such as a List Group. */
    children?: ReactNode;
    /** Brings the next part. Give back a promise, and it waits. When that fails, people can try again. */
    onLoadMore?: () => unknown;
    /** Whether there is more to come. */
    more?: boolean;
    /** How many parts come by themselves. After that people press a button, so they can reach what stands below. */
    auto?: number;
    /** How far before the end it starts, in pixels. */
    ahead?: number;
    /** Scrolls in a box of this height, such as `20rem`. Left out, the page scrolls. */
    maxHeight?: string;
    /** What it is, for screen readers, when it scrolls in a box. */
    label?: string;
    /** What it says at the end. */
    end?: ReactNode;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = { more: "Load more", loading: "Loading more", failed: "The next part did not come.", again: "Try again" };

export function InfiniteScroll({
  children,
  onLoadMore,
  more = false,
  auto = Infinity,
  ahead = 240,
  maxHeight,
  label = "List",
  end = "That is all",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: InfiniteScrollProps) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const box = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  const [parts, setParts] = useState(0);
  const load = async () => {
    // Two marks can come into view before the page is drawn again.
    if (busy.current || !onLoadMore) return;
    busy.current = true;
    setState("busy");
    try {
      await onLoadMore();
      setState("ready");
      setParts((count) => count + 1);
    } catch {
      setState("failed");
    }
    busy.current = false;
  };
  const latest = useRef(load);
  useEffect(() => void (latest.current = load));
  const waits = more && state === "ready" && parts < auto;
  useEffect(() => {
    const element = mark.current;
    if (!waits || !element || typeof IntersectionObserver === "undefined") return;
    // A new one after each part: when the end is still in view, it goes on.
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && void latest.current(), {
      root: maxHeight ? box.current : null,
      rootMargin: `0px 0px ${ahead}px`,
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, [waits, parts, ahead, maxHeight]);
  return (
    <div
      role={maxHeight ? "region" : undefined}
      aria-label={maxHeight ? label : undefined}
      tabIndex={maxHeight ? 0 : undefined}
      {...props}
      ref={box}
      aria-busy={state === "busy" || undefined}
      {...dress(
        { ...looks, className, style: { maxHeight, ...style } },
        "w-full min-w-0 text-start text-sm",
        maxHeight &&
          cn(
            "overflow-y-auto overscroll-contain rounded-[min(0.75rem,var(--btn-corner))] [scrollbar-width:thin]",
            lineInside,
          ),
      )}
    >
      {children}
      <div
        ref={mark}
        className="flex min-h-14 flex-wrap items-center justify-center gap-3 px-4 py-3 text-(--btn-muted)"
      >
        {state === "busy" ? (
          <Spinner {...looks} size="small">
            {say.loading}
          </Spinner>
        ) : state === "failed" ? (
          <>
            <span role="alert">{say.failed}</span>
            <Button {...looks} size="small" variant="soft" onClick={load}>
              {say.again}
            </Button>
          </>
        ) : more ? (
          <Button {...looks} size="small" variant="soft" onClick={load}>
            {say.more}
          </Button>
        ) : (
          end
        )}
      </div>
    </div>
  );
}
