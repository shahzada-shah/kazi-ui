"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { StarIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type RatingProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> &
  Look & {
    /** What is rated. */
    label?: string;
    /** A line under it that helps. */
    hint?: ReactNode;
    /** What is wrong, such as that nothing is picked. It is read out. */
    error?: ReactNode;
    /** How many stars it has, or null, when you keep it yourself. */
    value?: number | null;
    /** How many at the start. */
    defaultValue?: number | null;
    /** Runs when another one is picked. */
    onValueChange?: (stars: number) => void;
    /** How many stars there are. */
    max?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** Only shows it. */
    readOnly?: boolean;
    /** The name of the value in a form. */
    name?: string;
    /** Has the form ask for an answer. */
    required?: boolean;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
    /** Says one of them, for screen readers. */
    labelFor?: (stars: number, max: number) => string;
  };

export const starSizes = {
  small: "[--star:1rem] text-[0.8125rem]",
  medium: "[--star:1.375rem] text-sm",
  large: "[--star:1.875rem] text-base",
};
const star = "size-(--star)";

export function Rating({
  label,
  hint,
  error,
  value,
  defaultValue = null,
  onValueChange,
  max = 5,
  size = "medium",
  readOnly = false,
  name,
  required,
  disabled = false,
  labelFor = (stars, of) => `${stars} of ${of} stars`,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: RatingProps) {
  const own = useId();
  const base = id ?? own;
  const first = useRef<HTMLInputElement>(null);
  const [kept, setKept] = useState(defaultValue);
  const [over, setOver] = useState<number | null>(null);
  const still = useStill(motion);
  // How many were full before. The next ones fill one after the other.
  const [before, setBefore] = useState(0);
  useFormReset(first, () => setKept(defaultValue));
  const picked = (value === undefined ? kept : value) ?? 0;
  const shown = over ?? picked;
  const note = error || hint;
  const dressed = dress(
    { accent, theme, motion, corners, className, style },
    "w-fit max-w-full text-start",
    starSizes[size],
    disabled && "opacity-45",
  );
  const stars = Array.from({ length: Math.max(1, max) }, (_, index) => index + 1);
  const draw = (each: number) => {
    const full = each <= Math.round(shown);
    return (
      <span className="grid">
        <StarIcon className={cn(star, "col-start-1 row-start-1 text-(--btn-faint)")} />
        <StarIcon
          variant="solid"
          data-full={full || undefined}
          className={cn(
            star,
            "col-start-1 row-start-1 text-(--btn-tone)",
            !still && !readOnly && "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.34,1.7,0.64,1)]",
            !full && "scale-50 opacity-0",
          )}
          style={{ transitionDelay: full && !still ? `${Math.max(0, each - before - 1) * 45}ms` : undefined }}
        />
      </span>
    );
  };

  if (readOnly)
    return (
      <div
        {...props}
        id={base}
        role="img"
        aria-label={`${label ? `${label}: ` : ""}${labelFor(picked, max)}`}
        {...dressed}
      >
        <span className="flex gap-[calc(var(--star)*0.12)]">
          {stars.map((each) => (
            <span key={each}>{draw(each)}</span>
          ))}
        </span>
      </div>
    );
  return (
    <div
      {...props}
      id={base}
      role="radiogroup"
      aria-label={label ? undefined : (props["aria-label"] ?? "Rating")}
      aria-labelledby={label ? `${base}-label` : undefined}
      aria-describedby={note ? `${base}-note` : undefined}
      aria-invalid={Boolean(error) || undefined}
      aria-required={required || undefined}
      {...dressed}
    >
      {label && (
        <p id={`${base}-label`} className="mb-1.5 leading-tight font-medium">
          {label}
        </p>
      )}
      <div
        className="-ms-[calc(var(--star)*0.12)] flex w-fit"
        onPointerLeave={() => {
          setBefore(Math.round(shown));
          setOver(null);
        }}
      >
        {stars.map((each) => (
          <label
            key={each}
            onPointerEnter={(event) => {
              if (event.pointerType === "touch" || disabled) return;
              setBefore(Math.round(shown));
              setOver(each);
            }}
            className={cn(
              "relative flex rounded-[min(0.375rem,var(--btn-corner))] p-[calc(var(--star)*0.12)] transition-[scale] duration-150 has-focus-visible:outline-1 has-focus-visible:outline-solid has-focus-visible:outline-(--btn-muted) motion-reduce:transition-none",
              !disabled && "cursor-pointer has-active:scale-90",
            )}
          >
            <input
              ref={each === 1 ? first : undefined}
              type="radio"
              name={name ?? base}
              form={name ? undefined : `${base}-none`}
              value={each}
              checked={each === picked}
              required={required}
              disabled={disabled}
              aria-label={labelFor(each, max)}
              onChange={() => {
                setBefore(Math.round(shown));
                setKept(each);
                onValueChange?.(each);
              }}
              className="absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0"
            />
            {draw(each)}
          </label>
        ))}
      </div>
      {note && (
        <p
          id={`${base}-note`}
          aria-live="polite"
          className={cn("pt-1 text-[0.8125rem] leading-snug", error ? "text-(--btn-red)" : "text-(--btn-muted)")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
