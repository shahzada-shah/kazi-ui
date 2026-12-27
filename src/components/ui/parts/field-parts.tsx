"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { buttonColors, Count, edged, fact, outlined, sizes, useStill } from "./button-parts";
import type { FieldBaseProps } from "./field-props";
import { Reveal } from "./reveal";

/* What a field you type in is drawn with, on one line or on several. */

type Typed = HTMLInputElement | HTMLTextAreaElement;

/** Hands an element to more than one ref. */
export function join<Kind>(...refs: (Ref<Kind> | undefined)[]) {
  return (element: Kind | null) => {
    for (const ref of refs)
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
  };
}

/** Follows what is typed, whoever keeps it. */
export function useText<Kind extends Typed>(
  input: RefObject<Kind | null>,
  given: {
    value?: unknown;
    defaultValue?: unknown;
    onChange?: (event: ChangeEvent<Kind>) => void;
    onValueChange?: (value: string) => void;
  },
) {
  const [kept, setKept] = useState(String(given.defaultValue ?? ""));
  useFormReset(input, () => setKept(input.current?.value ?? ""));
  return {
    text: given.value === undefined ? kept : String(given.value ?? ""),
    onChange(event: ChangeEvent<Kind>) {
      given.onChange?.(event);
      setKept(event.target.value);
      given.onValueChange?.(event.target.value);
    },
    /** Types for someone, so the app hears of it the way it hears of a key. */
    write(next: string) {
      const element = input.current;
      if (!element) return;
      const kind = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(kind.prototype, "value")!.set!.call(element, next);
      element.dispatchEvent(new Event("input", { bubbles: true }));
    },
  };
}

const boxes = {
  outline: cn(edged, "[--fill:var(--btn-well)] hover:[--btn-edge:linear-gradient(var(--btn-faint),var(--btn-faint))]"),
  soft: "border-transparent bg-(--btn-soft) hover:bg-(--btn-soft-hover) focus-within:bg-(--btn-well) hover:focus-within:bg-(--btn-well)",
  quiet: "border-transparent hover:bg-(--btn-soft) focus-within:bg-(--btn-well) hover:focus-within:bg-(--btn-well)",
};

/** The words someone types, without anything a browser draws itself. On a phone they are large enough that it does not zoom in. */
export const typed =
  "w-full min-w-0 appearance-none border-0 bg-transparent text-(--btn-text) caret-(--btn-tone) outline-none placeholder:text-(--btn-muted) disabled:cursor-default pointer-coarse:text-base [&:autofill]:[-webkit-text-fill-color:var(--btn-text)] [&:autofill]:transition-[background-color] [&:autofill]:duration-0 [&:autofill]:delay-[99999s]";

/** A field's label, box, hint and error. `tall` boxes grow with what is in them. */
export function Field({
  id,
  text,
  max,
  tall = false,
  off,
  children,
  given: {
    label,
    labelAt = "above",
    hint,
    error,
    variant = "outline",
    size = "medium",
    count,
    errorMotion = "nudge",
    accent,
    theme,
    motion,
    corners,
    className,
    style,
  },
}: {
  id: string;
  text: string;
  max?: number;
  tall?: boolean;
  off?: boolean;
  children: ReactNode;
  given: FieldBaseProps & { className?: string; style?: React.CSSProperties };
}) {
  const still = useStill(motion);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  const box = useRef<HTMLDivElement>(null);
  const wrong = Boolean(error);
  const inside = labelAt === "inside" && Boolean(label);
  // Holds the last words while they fold away.
  const said = error || hint;
  const [last, setLast] = useState(said);
  if (said && said !== last) setLast(said);

  const before = useRef(wrong);
  useLayoutEffect(() => {
    if (wrong && !before.current && errorMotion === "nudge" && !still)
      box.current?.animate(
        [0, -5, 4, -2, 1, 0].map((x) => ({ translate: `${x}px` })),
        { duration: 340, easing: "ease-out" },
      );
    before.current = wrong;
  }, [wrong, errorMotion, still]);

  const left = max === undefined ? undefined : max - text.length;
  return (
    <div
      {...attributes}
      className={cn(
        "group/field w-full min-w-0 text-start text-(--btn-text)",
        sizes[size],
        off && "opacity-50",
        className,
      )}
      style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style }}
    >
      {label && !inside && (
        <label htmlFor={id} className="mb-2 block w-fit text-[0.93em] leading-none font-medium tracking-[-0.005em]">
          {label}
        </label>
      )}
      <div
        ref={box}
        data-box=""
        data-inside={inside || undefined}
        // Anywhere in the box puts the cursor in it.
        onPointerDown={(event: PointerEvent<HTMLElement>) => {
          if ((event.target as Element).closest("input, textarea, button, a, [tabindex]")) return;
          event.preventDefault();
          document.getElementById(id)?.focus();
        }}
        className={cn(
          "group/box relative flex cursor-text gap-2.5 rounded-[min(0.6875rem,var(--btn-corner))] border px-3 [&_svg]:shrink-0",
          tall ? "flex-col gap-0 px-0" : cn("items-center", inside ? "h-[calc(var(--btn)+0.75rem)]" : "h-(--btn)"),
          boxes[variant],
          off && "pointer-events-none",
        )}
      >
        {children}
        {/* A line that runs along the field as someone steps into it. */}
        <span
          aria-hidden
          className={cn(
            outlined,
            !still && "transition-[clip-path,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]",
            wrong
              ? "border-(--btn-red)"
              : "opacity-0 [clip-path:inset(0_100%_0_0)] group-focus-within/box:opacity-100 group-focus-within/box:[clip-path:inset(0)] rtl:[clip-path:inset(0_0_0_100%)] rtl:group-focus-within/box:[clip-path:inset(0)]",
          )}
        />
      </div>
      <Reveal open={Boolean(said) || Boolean(count)} still={still}>
        <div className="flex gap-3 pt-1.5 text-[0.8125rem] leading-snug text-(--btn-muted)">
          <p
            id={`${id}-note`}
            aria-live="polite"
            className={cn("min-w-0 flex-1 text-pretty", (wrong || (!said && last === error)) && "text-(--btn-red)")}
          >
            {said ?? last}
          </p>
          {count && (
            <span
              className={cn(
                "shrink-0 transition-colors",
                fact,
                "text-[0.92em] leading-[1.6]",
                left !== undefined && left <= 0 && "text-(--btn-red)",
              )}
            >
              <Count value={text.length} still={still} locale="en-US" />
              {max !== undefined && ` / ${max}`}
            </span>
          )}
        </div>
      </Reveal>
    </div>
  );
}

/** A label that rests where the words will be, and steps up when they come. It follows the input before it. */
export const InsideLabel = ({
  id,
  still,
  tall,
  children,
}: {
  id: string;
  still: boolean;
  tall?: boolean;
  children: ReactNode;
}) => (
  <label
    htmlFor={id}
    className={cn(
      "pointer-events-none absolute start-0 max-w-full origin-top-left truncate text-(--btn-muted) rtl:origin-top-right",
      tall ? "top-2 mx-3 max-w-[calc(100%-1.5rem)]" : "top-1.5",
      "peer-placeholder-shown:translate-y-[calc((var(--btn)-0.75rem)/2-0.32em)] peer-placeholder-shown:scale-100 peer-focus:translate-y-0 peer-focus:scale-[0.78] translate-y-0 scale-[0.78] peer-autofill:translate-y-0 peer-autofill:scale-[0.78]",
      tall && "peer-placeholder-shown:translate-y-1",
      !still && "transition-[translate,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
    )}
  >
    {children}
  </label>
);

/** A small button inside a field. Tab passes it, since the keyboard has its own ways. */
export const fieldButton =
  "relative -me-1.5 grid size-7 shrink-0 cursor-pointer place-items-center rounded-(--btn-corner) text-(--btn-muted) outline-none before:absolute before:-inset-1 hover:bg-(--btn-soft) hover:text-(--btn-tone) focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-(--btn-muted)";

/** Words that were just cleared. They fade where they stood. */
export function Gone({ onGone, className, children }: { onGone: () => void; className?: string; children: ReactNode }) {
  const ghost = useRef<HTMLSpanElement>(null);
  const done = useRef(onGone);
  useEffect(() => {
    const running = ghost.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 150,
      easing: "ease-out",
      fill: "forwards",
    });
    running?.finished.then(
      () => done.current(),
      () => {},
    );
    return () => running?.cancel();
  }, []);
  return (
    <span
      ref={ghost}
      aria-hidden
      className={cn("pointer-events-none absolute inset-x-0 flex items-center overflow-clip whitespace-pre", className)}
    >
      {children}
    </span>
  );
}
