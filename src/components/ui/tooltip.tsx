"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFloating } from "@/hooks/use-floating";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { buttonColors, useStill } from "./parts/button-parts";

export type TooltipProps = Look & {
  /** What it says. A few words: it goes away again, so nothing that people need belongs only here. */
  text?: ReactNode;
  /** The keys that do the same, such as `⌘K`. */
  keys?: string;
  /** What it belongs to: one element that can be reached with the keyboard, such as a button. */
  children?: ReactNode;
  /** The side it shows on, when there is room. */
  side?: "top" | "bottom";
  /** Ink stands out from the page. Paper has the color of a menu, for a longer text. */
  variant?: "ink" | "paper";
  /** How long the pointer rests before it shows, in milliseconds. The one next to it then shows at once. */
  delay?: number;
  /** How it comes in: it rises a little, fades, or is there at once. */
  enterMotion?: "rise" | "fade" | "none";
  /** Your own classes for the note. */
  className?: string;
};

/** When the last one was put away. Going along a toolbar, nobody waits twice. */
let lastSeen = -Infinity;

export function Tooltip({ text, keys, children, side = "top", variant = "ink", delay = 500, enterMotion = "rise", accent, theme, motion, corners, className }: TooltipProps) {
  const id = useId();
  const panel = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [quick, setQuick] = useState(false);
  const kind = useStill(motion) || quick ? "none" : enterMotion;
  const { style, ...attributes } = look({ accent, theme, motion, corners });
  const empty = !text && !keys;
  const of = () => panel.current?.previousElementSibling ?? null;

  function hide(after = 0) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOpen((was) => {
        if (was) lastSeen = performance.now();
        return false;
      });
    }, after);
  }

  // It sits right after what it belongs to and listens there, so it adds nothing around it.
  useEffect(() => {
    const element = of();
    if (!element || empty) return;
    const show = (after: number, quickly: boolean) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setQuick(quickly);
        setOpen(true);
      }, after);
    };
    const enter = (event: Event) => {
      if ((event as PointerEvent).pointerType === "touch") return;
      const warm = performance.now() - lastSeen < 300;
      show(warm ? 0 : delay, warm);
    };
    const leave = () => hide(80);
    const focus = () => element.querySelector(":focus-visible") || element.matches(":focus-visible") ? show(0, false) : undefined;
    const away = () => hide();
    const events: [string, (event: Event) => void][] = [["pointerenter", enter], ["pointerleave", leave], ["focusin", focus], ["focusout", away], ["pointerdown", away]];
    for (const [name, run] of events) element.addEventListener(name, run);
    // A screen reader reads it after the name, unless the name says the same.
    const said = element.getAttribute("aria-describedby")?.split(" ") ?? [];
    const same = typeof text === "string" && element.getAttribute("aria-label") === text && !keys;
    if (!same && !said.includes(id)) element.setAttribute("aria-describedby", [...said, id].join(" "));
    return () => {
      for (const [name, run] of events) element.removeEventListener(name, run);
      const rest = (element.getAttribute("aria-describedby")?.split(" ") ?? []).filter((each) => each !== id).join(" ");
      if (rest) element.setAttribute("aria-describedby", rest);
      else element.removeAttribute("aria-describedby");
    };
  }, [id, text, keys, delay, empty]);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Only the note goes, not the dialog it may be in.
      event.preventDefault();
      event.stopPropagation();
      hide();
    };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [open]);

  useFloating(panel, open && !empty, { align: "center", prefer: side, gap: 8, from: () => of()?.getBoundingClientRect(), onLost: () => hide() });

  return (
    <>
      {children}
      <span
        {...attributes}
        ref={panel}
        id={id}
        role="tooltip"
        popover="manual"
        // It stays while the pointer is on it, for people who enlarge the screen.
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={() => hide(80)}
        className={cn(
          "fixed inset-auto m-0! hidden w-max max-w-64 items-baseline gap-2 rounded-[min(0.5rem,var(--btn-corner))] border px-2.5 py-1.5 text-start text-[0.8125rem] leading-snug font-medium text-pretty whitespace-normal open:flex",
          variant === "ink" ? "border-transparent bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-line) bg-(--btn-float) font-normal text-(--btn-text)",
          "data-[side=bottom]:[--from:-0.25rem] data-[side=top]:[--from:0.25rem]",
          kind !== "none" && "opacity-0 transition-[opacity,translate,scale,display,overlay] transition-discrete duration-100 open:opacity-100 open:duration-200 open:ease-[cubic-bezier(0.22,1,0.36,1)] starting:open:opacity-0",
          kind === "rise" && "scale-[0.97] open:scale-100 starting:open:translate-y-(--from) starting:open:scale-[0.97]",
          className,
        )}
        style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...style }}
      >
        {text}
        {keys && <kbd dir="ltr" className="shrink-0 font-[inherit] tracking-wide opacity-60">{keys}</kbd>}
      </span>
    </>
  );
}
