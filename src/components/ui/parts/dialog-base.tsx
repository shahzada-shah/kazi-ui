"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { CloseButton } from "../close-button";
import { buttonColors, line, useStill } from "./button-parts";
import { readPace } from "./choice-parts";
import type { DialogBaseProps } from "./dialog-props";
import { join } from "./field-parts";

/** How many are open. The page behind holds still until the last one has closed. */
let holding = 0;
function holdPage() {
  const { style, clientWidth } = document.documentElement;
  if (holding++ === 0) {
    const bar = window.innerWidth - clientWidth;
    style.overflow = "hidden";
    // Keeps the page from getting wider when its scroll bar goes.
    if (bar > 0) style.paddingInlineEnd = `${bar}px`;
  }
  return () => {
    if (--holding > 0) return;
    style.overflow = "";
    style.paddingInlineEnd = "";
  };
}

/* Marked important: a parent that spaces its children out would move the dialog too. */
const places = {
  center: "m-auto! w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] rounded-[min(1.375rem,var(--btn-corner))]",
  side: "ms-auto! me-2! my-2! w-[calc(100vw-1rem)] h-[calc(100dvh-1rem)] max-h-none rounded-[min(1.375rem,var(--btn-corner))]",
  bottom: "mx-auto! mt-auto! mb-0! w-full max-h-[calc(100dvh-2.5rem)] rounded-t-[min(1.375rem,var(--btn-corner))] border-b-0",
};
const widths = { small: "max-w-[23rem]", medium: "max-w-[29rem]", large: "max-w-[44rem]" };
const hidden = {
  rise: "translate-y-4 scale-[0.98] starting:open:translate-y-4 starting:open:scale-[0.98]",
  grow: "scale-[0.94] starting:open:scale-[0.94]",
  fade: "",
  side: "translate-x-[calc(100%+1rem)] starting:open:translate-x-[calc(100%+1rem)] rtl:-translate-x-[calc(100%+1rem)] rtl:starting:open:-translate-x-[calc(100%+1rem)]",
  bottom: "translate-y-full starting:open:translate-y-full",
};

export function DialogBase({
  trigger,
  open: given,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  actions,
  placement = "center",
  size = "medium",
  locked = false,
  backdrop = "dim",
  enterMotion = "rise",
  enterSpeed = "normal",
  closeLabel = "Close",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ref,
  mayClose,
  footer,
  top,
  panel: outside,
  ...props
}: DialogBaseProps & {
  /** Asked before it closes. When it says no, it stays. */
  mayClose?: () => boolean;
  /** Takes the place of the buttons at the bottom. */
  footer?: ReactNode;
  /** Shown above the title. */
  top?: (close: () => void) => ReactNode;
  panel?: RefObject<HTMLDialogElement | null>;
}) {
  const own = useId();
  const base = id ?? own;
  const [kept, setKept] = useState(defaultOpen);
  const open = given ?? kept;
  // What is inside stays while it moves out.
  const [there, setThere] = useState(open);
  if (open && !there) setThere(true);
  const panel = useRef<HTMLDialogElement>(null);
  const pressed = useRef(false);
  const edge = placement !== "center";
  const kind = useStill(motion) ? "none" : enterMotion;
  const time = kind === "none" ? 0 : Math.round(readPace(enterSpeed) * (edge ? 1.3 : 1));
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });

  const change = (next: boolean) => {
    if (next === open) return;
    if (!next && mayClose && !mayClose()) return;
    setKept(next);
    onOpenChange?.(next);
  };
  const close = () => change(false);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    if (!element.open) element.showModal();
    const release = holdPage();
    return () => {
      release();
      if (element.open) element.close();
    };
  }, [open]);
  useEffect(() => {
    if (open || !there) return;
    const timer = setTimeout(() => setThere(false), time);
    return () => clearTimeout(timer);
  }, [open, there, time]);

  const fill = (inside: DialogBaseProps["children"]) => (typeof inside === "function" ? inside(close) : inside);
  const foot = footer ?? fill(actions);
  return (
    <>
      {trigger && (
        <span style={{ display: "contents" }} onClick={(event) => !event.defaultPrevented && change(true)}>
          {trigger}
        </span>
      )}
      <dialog
        {...props}
        {...attributes}
        ref={join(panel, outside, ref)}
        id={base}
        aria-labelledby={title ? `${base}-title` : props["aria-labelledby"]}
        aria-describedby={description ? `${base}-about` : undefined}
        onCancel={(event) => {
          // One inside this one, or a file picker, tells its own story.
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          if (!locked) close();
        }}
        onClose={(event) => {
          if (event.target !== event.currentTarget || !open) return;
          // The browser closed it by itself, which it does on a second Escape, or for a form in it.
          if (locked || (mayClose && !mayClose())) return event.currentTarget.showModal();
          setKept(false);
          onOpenChange?.(false);
        }}
        onPointerDown={(event) => (pressed.current = event.target === event.currentTarget)}
        onClick={(event) => {
          props.onClick?.(event);
          // Only a press that also began outside. Letting go there after marking some text does not count.
          if (!locked && pressed.current && event.target === event.currentTarget) close();
          pressed.current = false;
        }}
        className={cn(
          "fixed inset-0 hidden overflow-visible border border-(--btn-line) bg-(--btn-float) p-0! text-start text-[0.9375rem] text-(--btn-text) outline-none open:flex",
          places[placement],
          widths[size],
          placement === "bottom" && size === "medium" && "max-w-[36rem]",
          "backdrop:bg-black/45 dark:backdrop:bg-black/60",
          backdrop === "blur" && "backdrop:backdrop-blur-[6px]",
          kind !== "none" &&
            cn(
              "transition-[opacity,translate,scale,display,overlay] transition-discrete ease-[cubic-bezier(0.22,1,0.36,1)] [transition-duration:var(--time)] not-open:[transition-duration:calc(var(--time)*0.7)] open:translate-none open:scale-100",
              !edge && "opacity-0 open:opacity-100 starting:open:opacity-0",
              hidden[edge ? placement : kind],
              "backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-250 open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
            ),
          className,
        )}
        style={{ ...buttonColors(Boolean(theme), Boolean(accent)), "--time": `${time}ms`, ...accented, ...style } as CSSProperties}
      >
        {/* It covers the whole dialog, so a press on the dialog itself is one outside. */}
        <div className="flex max-h-[inherit] min-h-0 w-full flex-col">
          {there && (
            <>
              {top?.(close)}
              {(title || description) && (
                <div className={cn("shrink-0 px-6 pt-6 pb-1", !locked && "pe-14")}>
                  {title && <h2 id={`${base}-title`} className="text-[1.0625rem] leading-snug font-semibold text-pretty">{title}</h2>}
                  {description && <p id={`${base}-about`} className="mt-1 text-pretty text-(--btn-muted)">{description}</p>}
                </div>
              )}
              {children !== undefined && (
                <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-3 [scrollbar-width:thin]", !title && !description && "pt-6", !foot && "pb-6")}>{fill(children)}</div>
              )}
              {foot && <div className={cn("flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pt-3 pb-5", placement === "bottom" && "pb-[max(1.25rem,env(safe-area-inset-bottom))]", placement === "side" && "mt-auto")}>{foot}</div>}
              {/* Last, so the keyboard starts with what the dialog is for. */}
              {!locked && <CloseButton variant="quiet" label={closeLabel} onClose={close} className={cn("absolute end-3.5", top ? "top-6" : "top-4", line)} />}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
