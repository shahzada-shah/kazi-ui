"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { line, Spinner, Stack, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { CheckIcon, ChevronRightIcon } from "./signs";
import { dress } from "./dress";

export type SlideBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What a slide to the end does. */
    label?: string;
    /** What it says once it is done. */
    doneLabel?: string;
    /** The button for people who cannot slide. It shows after a press that did not slide, and to the keyboard. */
    fallbackLabel?: string;
    /** Runs at the end. Give back a promise, and it waits for that. When it fails, the handle goes back. */
    onConfirm?: () => void | Promise<unknown>;
    /** Shown on the handle. */
    icon?: ReactNode;
    /** How large it is. */
    size?: ButtonSize;
    /** For something that removes or stops. */
    danger?: boolean;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const sizes = {
  small: "h-10 text-[0.8125rem] [--grip:2rem]",
  medium: "h-12 text-sm [--grip:2.5rem]",
  large: "h-14 text-base [--grip:3rem]",
};

export function SlideBase({
  label = "Slide to confirm",
  doneLabel = "Confirmed",
  fallbackLabel = "Confirm without sliding",
  onConfirm,
  icon,
  size = "medium",
  danger = false,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  stays = false,
  done: given,
  ...props
}: SlideBaseProps & {
  /** Keeps the handle at the end. */
  stays?: boolean;
  /** Whether it is done, when that is kept elsewhere. */
  done?: boolean;
}) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [part, setPart] = useState(0);
  const [held, setHeld] = useState(false);
  const [state, setState] = useState<"ready" | "busy" | "done">("ready");
  const [asked, setAsked] = useState(false);
  const still = useStill(motion);
  const done = given ?? state === "done";
  const busy = state === "busy";
  const at = done || busy ? 1 : part;
  useEffect(() => () => clearTimeout(timer.current), []);

  async function confirm() {
    if (disabled || busy || done) return;
    setHeld(false);
    setAsked(false);
    const answer = onConfirm?.();
    try {
      if (answer) {
        setState("busy");
        await answer;
      }
      setState("done");
      setPart(stays ? 1 : 0);
      if (!stays) timer.current = setTimeout(() => setState("ready"), 1600);
    } catch {
      setState("ready");
      setPart(0);
    }
  }
  return (
    <div {...props} {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 max-w-sm")}>
      <div
        ref={track}
        data-part={at}
        className={cn(
          "relative flex items-center overflow-clip rounded-(--btn-corner) border border-(--btn-line) bg-(--btn-well) select-none",
          sizes[size],
          danger && "text-(--btn-red)",
          disabled && "opacity-50",
        )}
        style={{ "--part": at } as CSSProperties}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 start-0 rounded-[inherit]",
            danger ? "bg-[color-mix(in_srgb,var(--btn-red)_14%,transparent)]" : "bg-(--btn-soft-hover)",
            !held && !still && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ width: "calc(var(--grip) + 0.5rem + var(--part) * (100% - var(--grip) - 0.5rem))" }}
        />
        <span
          id={`${id}-words`}
          className={cn(
            "relative mx-auto px-[calc(var(--grip)+0.75rem)] text-center font-medium",
            !held && !still && "transition-opacity duration-200",
          )}
          style={{ opacity: done || busy ? 1 : Math.max(0, 1 - part * 1.6) }}
        >
          <Stack at={done ? 1 : 0} still={still} items={[label, doneLabel]} />
        </span>
        <button
          type="button"
          aria-label={label}
          aria-describedby={`${id}-how`}
          aria-busy={busy || undefined}
          disabled={disabled}
          onPointerDown={(event) => {
            if (busy || done) return;
            const width = (track.current?.clientWidth ?? 0) - event.currentTarget.offsetWidth - 8;
            const way = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
            const to = (x: number) => (width > 0 ? Math.min(1, Math.max(0, (x * way) / width)) : 0);
            setHeld(true);
            pull(event, {
              move: (x) => setPart(to(x)),
              end(x, _, ended) {
                setHeld(false);
                if (ended && to(x) > 0.94) return void confirm();
                setPart(0);
                if (ended && Math.abs(x) < 6) setAsked(true);
              },
            });
          }}
          // The keyboard has no way to slide, so Enter does it all.
          onClick={(event) => event.detail === 0 && confirm()}
          className={cn(
            "absolute grid size-(--grip) cursor-grab touch-none place-items-center rounded-[max(0.125rem,calc(var(--btn-corner)-0.25rem))] active:cursor-grabbing disabled:cursor-default [&_svg]:size-[1.25em]",
            danger ? "bg-(--btn-red) text-(--btn-panel)" : "bg-(--btn-solid) text-(--btn-on)",
            line,
            !held && !still && "transition-[inset-inline-start] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ insetInlineStart: "calc(0.25rem + var(--part) * (100% - var(--grip) - 0.5rem))" }}
        >
          <Stack
            at={busy ? 1 : done ? 2 : 0}
            still={still}
            items={[
              icon ?? <ChevronRightIcon key="go" className="rtl:rotate-180" />,
              <Spinner key="busy" />,
              <CheckIcon key="done" weight="bold" />,
            ]}
          />
        </button>
      </div>
      <span id={`${id}-how`} hidden>
        Slide it to the end, or press Enter
      </span>
      <span role="status" className="sr-only">
        {done ? doneLabel : busy ? "Working" : ""}
      </span>
      {/* For people who press where others slide. */}
      {!done && !busy && (
        <button
          type="button"
          disabled={disabled}
          onClick={confirm}
          className={cn(
            "mx-auto mt-2 block w-fit cursor-pointer rounded-[0.25rem] text-[0.8125rem] text-(--btn-muted) underline decoration-(--btn-faint) underline-offset-3 hover:text-(--btn-tone)",
            line,
            !asked && "sr-only focus-visible:not-sr-only focus-visible:mt-2",
          )}
        >
          {fallbackLabel}
        </button>
      )}
    </div>
  );
}
