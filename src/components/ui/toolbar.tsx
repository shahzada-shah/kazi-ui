"use client";

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { join } from "./parts/field-parts";
import { reachable } from "./parts/popup";
import { dress, panel } from "./parts/dress";

export type ToolbarProps = ComponentProps<"div"> &
  Look & {
    /** What it works on, for screen readers. */
    label?: string;
    /** Buttons, toggles and separators. */
    children?: ReactNode;
    /** On a surface of its own, or on the page. */
    variant?: "card" | "plain";
    /** Puts them under each other. */
    vertical?: boolean;
  };

const every = `${reachable}, [data-tool]:not(:disabled)`;

/** Tab goes to it once. The arrow keys go through what is in it. */
export function Toolbar({
  label = "Tools",
  children,
  variant = "card",
  vertical = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: ToolbarProps) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const tools = () =>
    [...(box.current?.querySelectorAll<HTMLElement>(every) ?? [])].filter(
      (tool) => !tool.closest("[popover], [inert], dialog"),
    );
  const settle = (to?: HTMLElement) => {
    const all = tools();
    last.current = to ?? (last.current && all.includes(last.current) ? last.current : (all[0] ?? null));
    for (const tool of all) {
      tool.dataset.tool = "";
      tool.tabIndex = tool === last.current ? 0 : -1;
    }
  };
  // After every change, since buttons come and go.
  useLayoutEffect(() => settle());

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const all = tools();
    if (!all.includes(target)) return;
    const along = vertical ? /^Arrow(Up|Down)$/ : /^Arrow(Left|Right)$/;
    if (!along.test(event.key) && !/^(Home|End)$/.test(event.key)) return;
    // Words are edited with the same keys, so a field lets go only at its ends.
    if (target instanceof HTMLInputElement && target.selectionStart !== null) {
      const end = event.key === "ArrowRight" ? target.value.length : event.key === "ArrowLeft" ? 0 : -1;
      if (target.selectionStart !== end || target.selectionEnd !== end) return;
    }
    const back = !vertical && getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const at = all.indexOf(target);
    const to =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? all.length - 1
          : at + (/Right|Down/.test(event.key) ? 1 : -1) * back;
    event.preventDefault();
    event.stopPropagation();
    all[(to + all.length) % all.length].focus();
  }
  return (
    <div
      {...props}
      ref={join(box, ref)}
      role="toolbar"
      aria-label={label}
      aria-orientation={vertical ? "vertical" : undefined}
      onKeyDownCapture={(event) => {
        props.onKeyDownCapture?.(event);
        if (!event.defaultPrevented) keys(event);
      }}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        props.onFocus?.(event);
        if (tools().includes(event.target)) settle(event.target);
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-fit max-w-full items-center gap-1 text-sm",
        vertical && "flex-col",
        variant === "card" &&
          cn(
            panel,
            "rounded-[min(0.875rem,var(--btn-corner))] p-1 [&_[data-kazi]]:rounded-[min(0.625rem,var(--btn-corner))]",
          ),
      )}
    >
      {children}
    </div>
  );
}

/** A thin line between two groups of tools. It lies across the toolbar it is in. */
export function ToolbarSeparator({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      {...props}
      data-kazi=""
      role="separator"
      className={cn(
        "mx-1 h-5 w-px shrink-0 bg-(--btn-line,currentColor) [[aria-orientation=vertical]>&]:mx-0 [[aria-orientation=vertical]>&]:my-1 [[aria-orientation=vertical]>&]:h-px [[aria-orientation=vertical]>&]:w-5",
        className,
      )}
    />
  );
}
