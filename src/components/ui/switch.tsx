"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import { Spinner, useStill } from "./parts/button-parts";
import { Choice, choiceFrame, lineAround, namedBy, readPace, realInput } from "./parts/choice-parts";
import type { ChoiceBaseProps } from "./parts/choice-props";
import { join } from "./parts/field-parts";

export type SwitchProps = Omit<ComponentProps<"input">, "size" | "type" | "checked" | "defaultChecked" | "children"> &
  ChoiceBaseProps & {
    /** Whether it is on. */
    checked?: boolean;
    /** Whether it is on at the start, when you do not keep it yourself. */
    defaultChecked?: boolean;
    /** Runs on every change. */
    onCheckedChange?: (checked: boolean) => void;
    /** Which side of the words it is on. At the end is for a list of settings. */
    side?: "start" | "end";
    /** A small icon in the knob while it is off. */
    icon?: ReactNode;
    /** A small icon in the knob while it is on. */
    iconOn?: ReactNode;
    /** Shows that the change is being saved. It takes no press until then. */
    busy?: boolean;
    /** How the knob moves: it stretches under a press and springs over, slides, or jumps. */
    knobMotion?: "stretch" | "slide" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    knobSpeed?: "slow" | "normal" | "fast" | number;
  };

export function Switch({
  label,
  hint,
  error,
  variant = "plain",
  size = "medium",
  side = "start",
  checked,
  defaultChecked = false,
  onCheckedChange,
  icon,
  iconOn,
  busy = false,
  knobMotion = "stretch",
  knobSpeed = "normal",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  onChange,
  onClick,
  ref,
  ...props
}: SwitchProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [kept, setKept] = useState(defaultChecked);
  useFormReset(input, () => setKept(input.current?.checked ?? false));
  const on = checked ?? kept;
  const kind = useStill(motion) ? "none" : knobMotion;
  const time = readPace(knobSpeed);
  const frame = choiceFrame({ size, accent, theme, motion, corners });
  const wide = variant === "card" || side === "end";
  const sign = busy ? <Spinner /> : on ? (iconOn ?? icon) : icon;

  return (
    <span
      {...frame.attributes}
      className={cn(
        "inline-flex max-w-full align-middle [--knob:calc(var(--mark)-0.125rem)]",
        wide && "flex w-full",
        frame.className,
        className,
      )}
      style={{ ...frame.style, ...style }}
    >
      <Choice
        id={name}
        on={on}
        off={disabled}
        boxed={variant === "card"}
        last={side === "end"}
        label={label}
        hint={hint}
        error={error}
        className={wide ? "w-full" : undefined}
        mark={
          <span
            className={cn(
              "group/switch relative flex h-[calc(var(--knob)+0.375rem)] w-[calc(var(--knob)*1.75+0.375rem)] items-center rounded-(--btn-corner) border p-[0.125rem]",
              lineAround,
              on ? "border-transparent bg-(--btn-solid)" : "border-(--btn-line) bg-(--btn-soft-hover)",
            )}
            style={{
              transition:
                kind === "none"
                  ? "none"
                  : `background-color ${Math.round(time * 0.8)}ms, border-color ${Math.round(time * 0.8)}ms`,
            }}
          >
            <input
              {...namedBy(name, { label: Boolean(label), note: Boolean(error || hint) })}
              {...props}
              ref={join(input, ref)}
              id={name}
              type="checkbox"
              role="switch"
              checked={checked}
              defaultChecked={checked === undefined ? defaultChecked : undefined}
              disabled={disabled}
              aria-busy={busy || undefined}
              aria-invalid={Boolean(error) || undefined}
              onClick={(event) => (busy ? event.preventDefault() : onClick?.(event))}
              onChange={(event) => {
                if (busy) return;
                onChange?.(event);
                setKept(event.target.checked);
                onCheckedChange?.(event.target.checked);
              }}
              className={realInput}
            />
            <span
              aria-hidden
              className={cn(
                "grid h-(--knob) w-(--knob) place-items-center rounded-[max(1px,calc(var(--btn-corner)-0.1875rem))] text-[calc(var(--knob)*0.66)] [&_svg]:size-[1em]",
                on
                  ? "ms-[calc(var(--knob)*0.75)] bg-(--btn-on) text-(--btn-solid)"
                  : "ms-0 bg-(--btn-muted) text-(--btn-panel) group-hover/choice:bg-(--btn-tone)",
                kind === "stretch" &&
                  !busy &&
                  !disabled &&
                  cn(
                    "group-active/choice:w-[calc(var(--knob)*1.22)]",
                    on && "group-active/choice:ms-[calc(var(--knob)*0.53)]",
                  ),
              )}
              style={{
                transition:
                  kind === "none"
                    ? "none"
                    : `margin ${time}ms ${kind === "stretch" ? "cubic-bezier(0.34, 1.4, 0.64, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)"}, width ${Math.round(time * 0.7)}ms cubic-bezier(0.22, 1, 0.36, 1), background-color ${time}ms`,
              }}
            >
              {sign}
            </span>
          </span>
        }
      />
    </span>
  );
}
