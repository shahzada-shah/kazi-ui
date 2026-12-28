"use client";

import { cloneElement, isValidElement, useId, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";
import { useStill } from "./parts/button-parts";
import { Reveal } from "./parts/reveal";

/** What the control gets, so that everything around it belongs to it. */
export type FieldControl = {
  id: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
  required?: boolean;
  disabled?: boolean;
};

export type FieldProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What the control is called. */
    label?: ReactNode;
    /** A quiet line under it. */
    hint?: ReactNode;
    /** What is wrong. It takes the place of the hint, and is read out. */
    error?: ReactNode;
    /** It has to be filled in. A mark says so, and the control knows. */
    required?: boolean;
    /** The words behind the label when it may stay empty, such as `optional`. */
    optional?: string;
    /** Something across from the label, such as a link. */
    beside?: ReactNode;
    /** For more than one control, such as a few buttons. The label then names all of them together. */
    group?: boolean;
    /** The size of the words. It fits an Input of the same size. */
    size?: ButtonSize;
    /** Dims it, and turns the control off. */
    disabled?: boolean;
    /** Your control. It gets an id and what it needs for screen readers. Or a function that gets them. */
    children?: ReactElement | ((control: FieldControl) => ReactNode) | ReactNode;
  };

const texts = { small: "text-[0.8125rem]", medium: "text-sm", large: "text-[0.9375rem]" };

export function Field({
  label,
  hint,
  error,
  required = false,
  optional,
  beside,
  group = false,
  size = "medium",
  disabled = false,
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: FieldProps) {
  const own = useId();
  const still = useStill(motion);
  const said = error || hint;
  const given = isValidElement<Partial<FieldControl>>(children) ? children.props : {};
  const name = given.id ?? id ?? `${own}-control`;
  const about = [given["aria-describedby"], said ? `${own}-note` : undefined].filter(Boolean).join(" ") || undefined;
  const control: FieldControl = {
    id: name,
    "aria-labelledby": label ? `${own}-label` : undefined,
    "aria-describedby": about,
    "aria-invalid": error ? true : undefined,
    "aria-required": required || undefined,
    // A plain element such as a div does not know these.
    ...(isValidElement(children) &&
    typeof children.type === "string" &&
    !/^(input|select|textarea|button)$/.test(children.type)
      ? {}
      : { required: required || undefined, disabled: disabled || undefined }),
  };
  const words = (
    <>
      {label}
      {required && (
        <span aria-hidden className="ms-1 text-(--btn-muted)">
          *
        </span>
      )}
      {optional && !required && <span className="ms-1.5 font-normal text-(--btn-muted)">{optional}</span>}
    </>
  );
  const title = "block w-fit text-[0.93em] leading-none font-medium tracking-[-0.005em]";
  return (
    <div
      {...(group && {
        role: "group",
        "aria-labelledby": label ? `${own}-label` : undefined,
        "aria-describedby": about,
        "aria-disabled": disabled || undefined,
      })}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        texts[size],
        disabled && "[&_label]:opacity-50",
      )}
    >
      {(label || beside) && (
        <div className="mb-2 flex min-w-0 items-baseline gap-3">
          {label &&
            (group ? (
              <span id={`${own}-label`} className={title}>
                {words}
              </span>
            ) : (
              <label id={`${own}-label`} htmlFor={name} className={title}>
                {words}
              </label>
            ))}
          {beside && <span className="ms-auto shrink-0 text-[0.93em] leading-none">{beside}</span>}
        </div>
      )}
      {typeof children === "function"
        ? children(control)
        : isValidElement(children) && !group
          ? cloneElement(children, {
              ...(/^(input|textarea)$/.test(String(children.type)) &&
                autofill((children.props as ComponentProps<"input">).autoComplete)),
              ...control,
            })
          : children}
      <Reveal open={Boolean(said)} still={still}>
        <p
          id={`${own}-note`}
          aria-live="polite"
          className={cn(
            "pt-1.5 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)",
            Boolean(error) && "text-(--btn-red)",
          )}
        >
          {said}
        </p>
      </Reveal>
    </div>
  );
}
