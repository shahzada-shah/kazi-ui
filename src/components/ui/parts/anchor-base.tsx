"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useInView } from "@/hooks/use-in-view";
import { useIndicator } from "@/hooks/use-indicator";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

export type AnchorRow = { label: string; href: string; /** How many steps in it stands. */ depth: number };

export type AnchorBaseProps = Omit<ComponentProps<"nav">, "children"> &
  Look & {
    /** What stands above it. */
    title?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** Runs when another part comes into view, with its id. */
    onActiveChange?: (id: string) => void;
  };

const idIn = (href: string) => decodeURIComponent(href.slice(href.indexOf("#") + 1));
const sizes = {
  small: "text-[0.8125rem] leading-4 [--pad:0.25rem]",
  medium: "text-sm leading-5 [--pad:0.3125rem]",
  large: "text-base leading-6 [--pad:0.375rem]",
};

export function AnchorBase({
  rows,
  title,
  size = "medium",
  onActiveChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  aside,
  read,
  wrap,
  ...props
}: AnchorBaseProps & {
  /** The parts, in the order of the page. */
  rows: readonly AnchorRow[];
  /** Stands across from the title. */
  aside?: ReactNode;
  /** How much of it is behind them, from 0 to 1. It fills the line. */
  read?: number;
  /** Puts the list into something else. It gets the id of the part in view. */
  wrap?: (list: ReactNode, at: string) => ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const all = rows.map((row) => ({ ...row, id: idIn(row.href) }));
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [chosen, setChosen] = useState<string | null>(null);
  const [last, setLast] = useState("");
  // The last one that reached the upper half. Between two parts, it stays where it was.
  const at = chosen ?? all.filter(({ id }) => seen.has(id)).at(-1)?.id ?? last;
  if (at !== last) setLast(at);
  const box = useIndicator(list, at);
  const tell = useRef(onActiveChange);
  useEffect(() => void (tell.current = onActiveChange));
  useEffect(() => {
    if (at) tell.current?.(at);
  }, [at]);
  // A short part at the end never reaches the top, so a press counts until someone scrolls.
  useEffect(() => {
    if (chosen === null) return;
    const free = () => setChosen(null);
    for (const name of ["wheel", "touchmove", "keydown"]) window.addEventListener(name, free, { passive: true });
    return () => {
      for (const name of ["wheel", "touchmove", "keydown"]) window.removeEventListener(name, free);
    };
  }, [chosen]);
  const see = (id: string, on: boolean) =>
    setSeen((before) => {
      if (before.has(id) === on) return before;
      const next = new Set(before);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const inside = (
    <>
      {(title || aside) && (
        <div className="mb-2 flex items-baseline justify-between gap-3 pe-2">
          {title && <p className="font-medium">{title}</p>}
          {aside}
        </div>
      )}
      <div ref={list} className="relative border-s border-(--btn-line)">
        {read !== undefined && (
          <span
            aria-hidden
            className={cn(
              "absolute -start-px top-0 h-full w-px origin-top bg-(--btn-faint)",
              !still && "transition-transform duration-150 ease-out",
            )}
            style={{ transform: `scaleY(${read})` }}
          />
        )}
        {box && (
          <span
            aria-hidden
            className={cn(
              "absolute -start-px top-0 w-px bg-(--btn-live)",
              !still && "transition-[translate,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{ height: box.height, translate: `0 ${box.top}px` }}
          />
        )}
        <ul className="m-0 list-none p-0">
          {all.map(({ id, href, label, depth }) => (
            <li key={href}>
              <a
                data-item={id}
                href={href.includes("#") ? href : `#${href}`}
                aria-current={at === id ? "location" : undefined}
                onClick={() => setChosen(id)}
                style={{ paddingInlineStart: `${1 + depth * 0.75}rem` }}
                className={cn(
                  "block py-(--pad) pe-2 text-pretty no-underline transition-colors duration-150",
                  lineInside,
                  at === id ? "text-(--btn-text)" : "text-(--btn-muted) hover:text-(--btn-text)",
                )}
              >
                {label}
              </a>
              <Watch id={id} onSee={see} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
  return (
    <nav
      aria-label={title ?? "On this page"}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start", sizes[size])}
    >
      {wrap ? wrap(inside, at) : inside}
    </nav>
  );
}

/** Knows whether a part is in the upper half of the screen. */
function Watch({ id, onSee }: { id: string; onSee: (id: string, on: boolean) => void }) {
  const part = useRef<Element>(null);
  useLayoutEffect(() => void (part.current = document.getElementById(id)), [id]);
  const seen = useInView(part, { margin: "0px 0px -55% 0px" });
  useEffect(() => onSee(id, seen), [id, seen, onSee]);
  return null;
}
