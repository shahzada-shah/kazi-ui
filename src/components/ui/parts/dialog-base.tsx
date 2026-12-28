"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { leave, stay } from "@/hooks/leave";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { shrink, zoomOf } from "@/lib/scale";
import { CloseButton } from "../close-button";
import { buttonColors, edged, line, useStill } from "./button-parts";
import { readPace } from "./choice-parts";
import type { DialogBaseProps } from "./dialog-props";
import { join } from "./field-parts";
import { Smooth } from "./smooth";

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
  bottom:
    "mx-auto! mt-auto! mb-0! w-full max-h-[calc(100dvh-2.5rem)] rounded-t-[min(1.375rem,var(--btn-corner))] border-b-0",
};
const widths = { small: "max-w-[23rem]", medium: "max-w-[29rem]", large: "max-w-[44rem]" };
const hidden = {
  rise: "translate-y-4 scale-[0.98] starting:open:translate-y-4 starting:open:scale-[0.98] inert:translate-y-4! inert:scale-[0.98]!",
  grow: "scale-[0.94] starting:open:scale-[0.94] inert:scale-[0.94]!",
  fade: "",
  expand: "",
  side: "[--out:calc(100%+1rem)] rtl:[--out:calc(-100%-1rem)] translate-x-(--out) starting:open:translate-x-(--out) inert:translate-x-(--out)!",
  bottom: "translate-y-full starting:open:translate-y-full inert:translate-y-full!",
};

/** From what was pressed to the place of the dialog. It only shows a part of itself on the way, so nothing in it is stretched. */
function unfold(element: HTMLElement, from: HTMLElement): Keyframe[] | undefined {
  const scale = zoomOf(element);
  const [at, to] = [from, element].map((each) => shrink(each.getBoundingClientRect(), scale));
  if (!at.width || !to.width || at.bottom < 0 || at.top > window.innerHeight / scale) return;
  const [across, down] = [Math.max(0, to.width - at.width) / 2, Math.max(0, to.height - at.height) / 2];
  const round = Math.min(parseFloat(getComputedStyle(from).borderTopLeftRadius) || 0, at.height / 2);
  return [
    {
      translate: `${at.left + at.width / 2 - to.left - to.width / 2}px ${at.top + at.height / 2 - to.top - to.height / 2}px`,
      clipPath: `inset(${down}px ${across}px round ${round}px)`,
    },
    { translate: "0px 0px", clipPath: `inset(0px 0px round ${getComputedStyle(element).borderTopLeftRadius})` },
  ];
}

/** The frame around a dialog. What it is about lies in it as a panel, and the buttons sit on the frame itself. */
export const shell = cn(edged, "[--fill:var(--btn-shell)]");

/** What is in a dialog: the panel, and the row of buttons under it. */
export function DialogFace({
  base,
  title,
  description,
  children,
  foot,
  note,
  placement = "center",
  onClose,
  closeLabel,
  bare,
  smooth = false,
  still = false,
  lead,
  above,
}: {
  base: string;
  /** Beside the title. */ lead?: ReactNode;
  /** Over the title. */ above?: ReactNode;
  /** Follows the height of what is in it. */ smooth?: boolean;
  still?: boolean;
  /** Nothing but what is given, up to the edges of the panel. */ bare?: boolean;
  children?: ReactNode;
  foot?: ReactNode;
  onClose?: () => void;
} & Pick<DialogBaseProps, "title" | "description" | "note" | "placement" | "closeLabel">) {
  const under = foot || note;
  return (
    <>
      <div
        className={cn(
          "relative m-1 flex min-h-0 flex-1 flex-col overflow-clip rounded-[max(0px,calc(min(1.375rem,var(--btn-corner))-0.3125rem))] border border-(--btn-line) bg-(--btn-panel)",
          under && "mb-0",
        )}
      >
        {(title || description) && (
          <div className={cn("shrink-0 px-5 pt-5", children === undefined ? "pb-5" : "pb-1", onClose && "pe-13")}>
            {above}
            {title && (
              <div className={cn(lead && "flex items-start gap-1.5")}>
                {lead}
                <h2
                  id={`${base}-title`}
                  className="text-[1.0625rem] leading-snug font-semibold tracking-[-0.015em] text-pretty"
                >
                  {title}
                </h2>
              </div>
            )}
            {description && (
              <p id={`${base}-about`} className="mt-1 text-[0.875rem] leading-normal text-pretty text-(--btn-muted)">
                {description}
              </p>
            )}
          </div>
        )}
        {bare && children}
        {!bare && children !== undefined && (
          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-5 [scrollbar-width:thin]",
              !title && !description && "pt-5",
            )}
          >
            <Smooth on={smooth} still={still}>
              {children}
            </Smooth>
          </div>
        )}
        {/* Last, so the keyboard starts with what the dialog is for. */}
        {onClose && !bare && (
          <CloseButton
            size="small"
            variant="quiet"
            label={closeLabel}
            onClose={onClose}
            className={cn("absolute end-3 top-3.5", line)}
          />
        )}
      </div>
      {under && (
        <div
          className={cn(
            "flex shrink-0 flex-wrap items-center justify-end gap-2 p-2.5",
            placement === "bottom" && "pb-[max(0.625rem,env(safe-area-inset-bottom))]",
          )}
        >
          {note && <div className="me-auto ps-2.5 text-[0.8125rem] text-(--btn-muted)">{note}</div>}
          {foot}
        </div>
      )}
    </>
  );
}

export function DialogBase({
  trigger,
  open: given,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  actions,
  note,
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
  bare,
  smooth,
  lead,
  above,
  onEscape,
  ...props
}: DialogBaseProps & {
  /** Asked before it closes. When it says no, it stays. */
  mayClose?: () => boolean;
  /** Takes the place of the buttons at the bottom. */
  footer?: ReactNode;
  /** Shown above the title. */
  top?: (close: () => void) => ReactNode;
  panel?: RefObject<HTMLDialogElement | null>;
  /** Beside the title. */
  lead?: ReactNode;
  /** Over the title. */
  above?: ReactNode;
  /** Asked first on Escape. When it says yes, that was all, and the dialog stays. */
  onEscape?: () => boolean;
  /** Leaves out the cross and the room around what is in it. Give it an `aria-label`. */
  bare?: boolean;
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
  const way = useRef({ expands: false, time });
  useLayoutEffect(() => {
    way.current = { expands: kind === "expand" && !edge, time };
  });
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  // Above the one that opens it: when all of it goes, this hears of it first.
  const gone = useRef(false);
  useLayoutEffect(() => {
    gone.current = false;
    return () => void (gone.current = true);
  }, []);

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
    const from =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : null;
    if (stay(element)) {
      // It never closed, so the browser does not bring the keyboard in again.
      element.tabIndex = -1;
      element.focus({ preventScroll: true });
    } else if (!element.open) element.showModal();
    const release = holdPage();
    const eases = "cubic-bezier(0.22, 1, 0.36, 1)";
    const [small, full] = (way.current.expands && from && unfold(element, from)) || [];
    if (small && full) {
      element.animate(
        [
          { ...small, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { ...full, opacity: 1 },
        ],
        { duration: way.current.time, easing: eases },
      );
      element.firstElementChild?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1 }], {
        duration: way.current.time,
      });
    }
    return () => {
      release();
      const [last, first] = (small && from && unfold(element, from)) || [];
      const shut = () => element.close();
      if (gone.current) return shut();
      leave(element, shut);
      if (!first || !last) return;
      element.animate(
        [
          { ...first, opacity: 1 },
          { opacity: 1, offset: 0.6 },
          { ...last, opacity: 0 },
        ],
        { duration: way.current.time * 0.7, easing: eases },
      );
      element.firstElementChild?.animate([{ opacity: 1 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], {
        duration: way.current.time * 0.7,
      });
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
          if (!locked && !onEscape?.()) close();
        }}
        onClose={(event) => {
          if (event.target !== event.currentTarget || !open) return;
          // The browser closed it by itself, which it does on a second Escape, or for a form in it.
          if (locked || onEscape?.() || (mayClose && !mayClose())) return event.currentTarget.showModal();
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
          "fixed inset-0 hidden overflow-visible p-0! text-start text-[0.9375rem] text-(--btn-text) outline-none open:flex",
          shell,
          places[placement],
          widths[size],
          placement === "bottom" && size === "medium" && "max-w-[36rem]",
          "backdrop:bg-black/45 dark:backdrop:bg-black/60",
          backdrop === "blur" && "backdrop:backdrop-blur-[6px]",
          kind !== "none" &&
            cn(
              "transition-[opacity,translate,scale,display,overlay] transition-discrete ease-[cubic-bezier(0.22,1,0.36,1)] [transition-duration:var(--time)] not-open:[transition-duration:calc(var(--time)*0.7)] inert:[transition-duration:calc(var(--time)*0.7)]! open:translate-none open:scale-100",
              !edge && "opacity-0 open:opacity-100 starting:open:opacity-0 inert:opacity-0!",
              hidden[edge ? placement : kind],
              "backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-250 open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
            ),
          className,
        )}
        style={
          {
            ...buttonColors(Boolean(theme), Boolean(accent)),
            "--time": `${time}ms`,
            ...accented,
            ...style,
          } as CSSProperties
        }
      >
        {/* It covers the whole dialog, so a press on the dialog itself is one outside. */}
        <div className="flex max-h-[inherit] min-h-0 w-full flex-col">
          {there && (
            <>
              <DialogFace
                base={base}
                title={title}
                description={description}
                foot={foot}
                note={note}
                placement={placement}
                onClose={locked ? undefined : close}
                closeLabel={closeLabel}
                bare={bare}
                smooth={smooth}
                still={kind === "none"}
                lead={lead}
                above={above}
              >
                {children === undefined ? undefined : fill(children)}
              </DialogFace>
              {/* Drawn first and reached last, so the keyboard starts with what the dialog is for. */}
              {top && <div className="order-first shrink-0">{top(close)}</div>}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
