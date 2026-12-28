"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import { fact, useStill } from "./parts/button-parts";
import { Field, Gone, fieldButton, InsideLabel, join, typed, useText } from "./parts/field-parts";
import type { FieldBaseProps } from "./parts/field-props";

export type InputProps = Omit<ComponentProps<"input">, "size" | "type" | "value" | "defaultValue"> &
  FieldBaseProps & {
    /** What is typed in it. A password can be shown with the eye at the end. */
    type?: "text" | "email" | "password" | "search" | "tel" | "url" | "number";
    /** What is in it, when you keep it yourself. */
    value?: string | number;
    /** What is in it at the start. */
    defaultValue?: string | number;
    /** Shown at the front, such as a magnifier. */
    icon?: ReactNode;
    /** Fixed words before what is typed, such as `https://`. */
    before?: ReactNode;
    /** Fixed words after it, such as `kg`. */
    after?: ReactNode;
    /** Anything at the end, such as a small button. */
    end?: ReactNode;
    /** Adds a cross that empties it. */
    clearable?: boolean;
    /** Adds a minus and a plus to a number. They go by `step`, and stop at `min` and `max`. */
    stepper?: boolean;
    /** What the small buttons are called, for screen readers. */
    labels?: { clear?: string; show?: string; less?: string; more?: string };
  };

export function Input({
  type = "text",
  icon,
  before,
  after,
  end,
  clearable = false,
  stepper = false,
  labels,
  label,
  labelAt = "above",
  hint,
  error,
  variant,
  size,
  count = false,
  errorMotion,
  onValueChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  value,
  defaultValue,
  onChange,
  placeholder,
  id,
  disabled,
  ref,
  ...props
}: InputProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false);
  const [gone, setGone] = useState("");
  const still = useStill(motion);
  const { text, onChange: follow, write } = useText(input, { value, defaultValue, onChange, onValueChange });
  const inside = labelAt === "inside" && Boolean(label);
  const part = Boolean(before) && !inside && !icon;
  const nudge = (way: "stepUp" | "stepDown") => {
    input.current?.[way]();
    // The app hears of it the way it hears of a key.
    input.current?.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const reached = (edge: unknown, way: number) =>
    edge !== undefined && edge !== "" && text !== "" && (Number(text) - Number(edge)) * way >= 0;

  return (
    <Field
      id={name}
      text={text}
      max={props.maxLength}
      off={disabled}
      given={{
        label,
        labelAt,
        hint,
        error,
        variant,
        size,
        count,
        errorMotion,
        accent,
        theme,
        motion,
        corners,
        className,
        style,
      }}
    >
      {icon && (
        <span aria-hidden className="flex text-(--btn-muted) [&_svg]:size-[1.15em]">
          {icon}
        </span>
      )}
      {/* Fixed words have a part of the field to themselves. */}
      {part && (
        <span
          className={cn(
            "-ms-3 flex h-full shrink-0 items-center rounded-s-[min(0.625rem,var(--btn-corner))] border-e border-(--btn-line) bg-(--btn-soft) px-3 text-(--btn-muted) select-none",
            fact,
          )}
        >
          {before}
        </span>
      )}
      <span className={cn("relative flex h-full min-w-0 flex-1 items-center", inside && "items-end pb-1.5")}>
        {before && !part && (
          <span
            className={cn(
              "shrink-0 text-(--btn-muted) transition-opacity select-none",
              inside && "group-[:not(:focus-within):has(:placeholder-shown)]/field:opacity-0",
            )}
          >
            {before}
          </span>
        )}
        <input
          {...autofill(props.autoComplete)}
          {...props}
          ref={join(input, ref)}
          id={name}
          type={type === "password" && shown ? "text" : type}
          value={value}
          defaultValue={defaultValue}
          onChange={follow}
          disabled={disabled}
          // A label inside knows from this whether the field is empty.
          placeholder={placeholder ?? " "}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [props["aria-describedby"], (error || hint) && `${name}-note`].filter(Boolean).join(" ") || undefined
          }
          className={cn(
            typed,
            "peer",
            !inside && "h-full",
            inside && "placeholder:opacity-0 focus:placeholder:opacity-100",
            type === "number" && "[appearance:textfield] tabular-nums [&::-webkit-inner-spin-button]:appearance-none",
            type === "search" && "[&::-webkit-search-cancel-button]:appearance-none",
            after && "field-sizing-content w-auto max-w-full",
            type === "password" && "[&::-ms-reveal]:hidden",
          )}
        />
        {/* What was cleared fades where it stood. */}
        {gone && (
          <Gone key={gone} onGone={() => setGone("")} className={inside ? "bottom-1.5" : "inset-y-0"}>
            {gone}
          </Gone>
        )}
        {after && (
          <span
            className={cn(
              "shrink-0 ps-1.5 text-(--btn-muted) select-none",
              fact,
              inside && "transition-opacity group-[:not(:focus-within):has(:placeholder-shown)]/field:opacity-0",
            )}
          >
            {after}
          </span>
        )}
        {inside && (
          <InsideLabel id={name} still={still}>
            {label}
          </InsideLabel>
        )}
      </span>
      {clearable && !disabled && !props.readOnly && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={labels?.clear ?? "Clear"}
          onClick={() => {
            if (!still && type !== "password") setGone(text);
            write("");
            input.current?.focus();
          }}
          className={cn(
            fieldButton,
            "transition-[opacity,scale,visibility]",
            text === "" && "invisible scale-75 opacity-0",
          )}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden
            className="size-3.5"
          >
            <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
          </svg>
        </button>
      )}
      {type === "password" && (
        <button
          type="button"
          aria-label={labels?.show ?? "Show the password"}
          aria-pressed={shown}
          disabled={disabled}
          onClick={() => setShown(!shown)}
          className={fieldButton}
        >
          <Eye open={shown} still={still} />
        </button>
      )}
      {stepper && type === "number" && !props.readOnly && (
        <span className="-me-1.5 flex">
          {(["stepDown", "stepUp"] as const).map((way) => {
            const more = way === "stepUp";
            return (
              // Tab passes them, since the arrow keys do the same in the field.
              <button
                key={way}
                type="button"
                tabIndex={-1}
                aria-label={more ? (labels?.more ?? "More") : (labels?.less ?? "Less")}
                disabled={disabled || reached(more ? props.max : props.min, more ? 1 : -1)}
                onClick={() => nudge(way)}
                className={cn(fieldButton, "me-0 disabled:cursor-default disabled:opacity-35")}
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  aria-hidden
                  className="size-3.5"
                >
                  <path d={more ? "M8 3.5v9M3.5 8h9" : "M3.5 8h9"} />
                </svg>
              </button>
            );
          })}
        </span>
      )}
      {end}
    </Field>
  );
}

/** An eye with a line that draws itself across. */
const Eye = ({ open, still }: { open: boolean; still: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className="size-4.5"
  >
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.75" />
    <path
      d="m4 4 16 16"
      pathLength={1}
      strokeDasharray="1 2"
      style={{
        strokeDashoffset: open ? 1 : 0,
        opacity: open ? 0 : 1,
        transition: still ? "none" : "stroke-dashoffset 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms",
      }}
    />
  </svg>
);
