"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { scaleOf, shrink } from "@/lib/scale";
import type { ButtonSize } from "./parts/button-props";
import { useStill } from "./parts/button-parts";
import { Choice, choiceFrame, lineAround, namedBy, readPace, realInput } from "./parts/choice-parts";
import type { RadioItem } from "./parts/choice-props";

export type { RadioItem };

export type RadioGroupProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  Look & {
    /** The question. It is shown above the choices. */
    label?: string;
    /** A line under the question that helps. */
    hint?: ReactNode;
    /** What is wrong, such as that nothing is picked. It is read out. */
    error?: ReactNode;
    /** The choices: plain words, or items with a hint, a price or an icon. */
    items?: readonly (string | RadioItem)[];
    /** What is picked, by value. */
    value?: string | null;
    /** What is picked at the start, when you do not keep the value yourself. */
    defaultValue?: string | null;
    /** Runs when another one is picked. */
    onValueChange?: (value: string) => void;
    /** Plain lines, or cards that can be pressed anywhere. */
    variant?: "plain" | "card";
    /** How large they are. */
    size?: ButtonSize;
    /** Puts them beside each other, on more rows when there is no room. */
    inline?: boolean;
    /** How the dot changes places: it glides to the new one, pops up there, or is there at once. */
    dotMotion?: "glide" | "pop" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    dotSpeed?: "slow" | "normal" | "fast" | number;
    /** The name of the value in a form. */
    name?: string;
    /** Has the form ask for an answer. */
    required?: boolean;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };

const NO_ITEMS: readonly RadioItem[] = [];

export function RadioGroup({
  label,
  hint,
  error,
  items = NO_ITEMS,
  value,
  defaultValue = null,
  onValueChange,
  variant = "plain",
  size = "medium",
  inline = false,
  dotMotion = "glide",
  dotSpeed = "normal",
  name,
  required,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: RadioGroupProps) {
  const own = useId();
  const base = id ?? own;
  const list = items.map((entry) =>
    typeof entry === "string" ? { label: entry, value: entry } : { ...entry, value: entry.value ?? entry.label },
  ) as (RadioItem & { value: string })[];
  const [kept, setKept] = useState(defaultValue);
  const picked = value === undefined ? kept : value;
  const first = useRef<HTMLInputElement>(null);
  useFormReset(first, () => setKept(defaultValue));
  const box = useRef<HTMLDivElement>(null);
  const kind = useStill(motion) ? "none" : dotMotion;
  const time = readPace(dotSpeed);
  const boxed = variant === "card";
  const frame = choiceFrame({ size, accent, theme, motion, corners });

  const last = useRef(picked);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = picked;
    if (kind === "none" || from === picked || picked === null) return;
    const find = (value: string | null) =>
      value === null ? null : box.current?.querySelector<HTMLElement>(`[data-dot="${CSS.escape(value)}"]`);
    const [old, now] = [find(from), find(picked)];
    if (!now) return;
    // On cards, the line around the old one travels to the new one.
    const scale = scaleOf(now);
    const place = (each?: HTMLElement | null) => each && shrink(each.getBoundingClientRect(), scale);
    const [was, is] = [old, now].map((each) =>
      place(each?.closest("label")?.querySelector<HTMLElement>("[data-frame]")),
    );
    if (kind === "glide" && was && is)
      now
        .closest("label")!
        .querySelector("[data-frame]")!
        .animate(
          [
            {
              translate: `${was.left - is.left}px ${was.top - is.top}px`,
              width: `${was.width}px`,
              height: `${was.height}px`,
              opacity: 1,
            },
            { translate: "0 0", width: `${is.width}px`, height: `${is.height}px`, opacity: 1 },
          ],
          { duration: time * 1.25, easing: "cubic-bezier(0.32, 0.9, 0.3, 1)" },
        );
    const [a, b] = [place(old), shrink(now.getBoundingClientRect(), scale)];
    // Straight up or down it can glide. Sideways it would run over the words.
    if (kind === "glide" && a && Math.abs(a.left - b.left) < 2) {
      const way = a.top - b.top;
      now.animate(
        [
          { translate: `0 ${way}px`, scale: "1 1" },
          { scale: "0.82 1.5", offset: 0.35 },
          { translate: "0 0", scale: "1 1" },
        ],
        { duration: time * 1.15, easing: "cubic-bezier(0.32, 0.9, 0.3, 1)" },
      );
    } else
      now.animate(
        [
          { scale: "0.2", opacity: 0 },
          { scale: "1", opacity: 1 },
        ],
        { duration: time, easing: "cubic-bezier(0.34, 1.35, 0.64, 1)" },
      );
  }, [picked, kind, time]);

  return (
    <div
      {...props}
      {...frame.attributes}
      ref={box}
      id={base}
      role="radiogroup"
      aria-labelledby={label ? `${base}-question` : props["aria-labelledby"]}
      aria-describedby={error || hint ? `${base}-help` : undefined}
      aria-invalid={Boolean(error) || undefined}
      aria-required={required || undefined}
      className={cn("min-w-0", frame.className, className)}
      style={{ ...frame.style, ...style }}
    >
      {label && (
        <p id={`${base}-question`} className="font-medium">
          {label}
        </p>
      )}
      {(error || hint) && (
        <p
          id={`${base}-help`}
          aria-live="polite"
          className={cn("text-[0.925em] leading-snug text-pretty", error ? "text-(--btn-red)" : "text-(--btn-muted)")}
        >
          {error || hint}
        </p>
      )}
      <div
        className={cn(
          (label || error || hint) && "mt-2.5",
          inline
            ? boxed
              ? cn(
                  "grid gap-2",
                  list.some((item) => item.hint || item.detail)
                    ? "grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]"
                    : "grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))]",
                )
              : "flex flex-wrap gap-x-6 gap-y-2.5"
            : cn("grid justify-items-start", boxed ? "gap-2" : "gap-2.5"),
        )}
      >
        {list.map((item, index) => {
          const on = item.value === picked;
          const each = `${base}-${index}`;
          const off = disabled || item.disabled;
          return (
            <Choice
              key={item.value}
              id={each}
              on={on}
              off={off}
              boxed={boxed}
              label={item.label}
              hint={item.hint}
              icon={item.icon}
              detail={item.detail}
              // The one with the dot lies on top, so the dot is never under another card on its way.
              className={on ? "z-1" : undefined}
              mark={
                <span
                  className={cn(
                    "relative grid size-(--mark) place-items-center rounded-full border bg-(--btn-well) transition-[border-color,scale] duration-200",
                    lineAround,
                    on ? "border-(--btn-solid)" : "border-(--btn-faint)",
                    Boolean(error) && !on && "border-(--btn-red)",
                    kind !== "none" && "group-active/choice:has-enabled:scale-90",
                  )}
                >
                  <input
                    {...namedBy(each, { label: true, note: Boolean(item.hint), detail: Boolean(item.detail) })}
                    ref={index === 0 ? first : undefined}
                    type="radio"
                    name={name ?? base}
                    // Without a name of its own, it stays out of the form.
                    form={name ? undefined : `${base}-none`}
                    value={item.value}
                    checked={on}
                    required={required}
                    disabled={off}
                    onChange={() => {
                      setKept(item.value);
                      onValueChange?.(item.value);
                    }}
                    className={realInput}
                  />
                  <span
                    data-dot={item.value}
                    aria-hidden
                    className={cn("size-[calc(var(--mark)*0.44)] rounded-full bg-(--btn-solid)", !on && "opacity-0")}
                  />
                </span>
              }
            />
          );
        })}
      </div>
    </div>
  );
}
