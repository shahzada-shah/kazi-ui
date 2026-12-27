"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import { useStill } from "./parts/button-parts";
import { Choice, choiceFrame, lineAround, namedBy, readPace, realInput } from "./parts/choice-parts";
import type { ChoiceBaseProps } from "./parts/choice-props";
import { join } from "./parts/field-parts";

export type CheckboxProps = Omit<ComponentProps<"input">, "size" | "type" | "checked" | "defaultChecked" | "children"> &
  ChoiceBaseProps & {
    /** Whether it is checked. Mixed is for a list where only some are. */
    checked?: boolean | "mixed";
    /** Whether it is checked at the start, when you do not keep it yourself. */
    defaultChecked?: boolean;
    /** Runs on every change. */
    onCheckedChange?: (checked: boolean) => void;
    /** How the check comes in: it draws itself, pops, or fills from the middle. */
    checkMotion?: "draw" | "pop" | "fill" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    checkSpeed?: "slow" | "normal" | "fast" | number;
    /** Draws a line through the words once it is checked, for a list of things to do. */
    strike?: boolean;
  };

export function Checkbox({
  label,
  hint,
  error,
  variant = "plain",
  size = "medium",
  checked,
  defaultChecked = false,
  onCheckedChange,
  checkMotion = "draw",
  checkSpeed = "normal",
  strike = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  onChange,
  ref,
  ...props
}: CheckboxProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [kept, setKept] = useState(defaultChecked);
  useFormReset(input, () => setKept(input.current?.checked ?? false));
  const state = checked ?? kept;
  const mixed = state === "mixed";
  const still = useStill(motion);
  const kind = still ? "none" : checkMotion;
  const time = readPace(checkSpeed);
  const frame = choiceFrame({ size, accent, theme, motion, corners });

  useEffect(() => {
    if (input.current) input.current.indeterminate = mixed;
  }, [mixed, state]);

  return (
    <span
      {...frame.attributes}
      className={cn(
        "inline-flex max-w-full align-middle",
        variant === "card" && "flex w-full",
        frame.className,
        className,
      )}
      style={{ ...frame.style, ...style }}
    >
      <Choice
        id={name}
        on={state !== false}
        off={disabled}
        boxed={variant === "card"}
        label={
          label !== undefined &&
          label !== null &&
          (strike ? (
            <Struck on={state === true} time={kind === "none" ? 0 : time}>
              {label}
            </Struck>
          ) : (
            label
          ))
        }
        hint={hint}
        error={error}
        mark={
          <Box on={state !== false} mixed={mixed} kind={kind} time={time} wrong={Boolean(error)}>
            <input
              {...namedBy(name, { label: Boolean(label), note: Boolean(error || hint) })}
              {...props}
              ref={join(input, ref)}
              id={name}
              type="checkbox"
              checked={checked === undefined ? undefined : state === true}
              defaultChecked={checked === undefined ? defaultChecked : undefined}
              disabled={disabled}
              aria-invalid={Boolean(error) || undefined}
              onChange={(event) => {
                onChange?.(event);
                setKept(event.target.checked);
                // From mixed, a press checks all of them.
                onCheckedChange?.(mixed || event.target.checked);
              }}
              className={realInput}
            />
          </Box>
        }
      />
    </span>
  );
}

const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const SPRING = "cubic-bezier(0.34, 1.9, 0.64, 1)";

/** The box gives a little under a press. Its fill comes first and the check right after. Off again takes about half as long. */
function Box({
  on,
  mixed,
  kind,
  time,
  wrong,
  children,
}: {
  on: boolean;
  mixed: boolean;
  kind: NonNullable<CheckboxProps["checkMotion"]>;
  time: number;
  wrong: boolean;
  children: React.ReactNode;
}) {
  const run = (names: string[], active: boolean, delay = 0, easing = SOFT): CSSProperties => ({
    transition:
      kind === "none"
        ? "none"
        : names
            .map(
              (name) =>
                `${name} ${Math.round(active ? time : time * 0.55)}ms ${active ? easing : SOFT} ${Math.round(active ? delay : 0)}ms`,
            )
            .join(", "),
  });
  const fill: CSSProperties =
    kind === "fill"
      ? { clipPath: `circle(${on ? 75 : 0}% at 50% 50%)`, ...run(["clip-path"], on) }
      : {
          opacity: on ? 1 : 0,
          scale: on ? "1" : kind === "pop" ? "0.3" : "0.75",
          ...run(["opacity", "scale"], on, 0, kind === "pop" ? SPRING : SOFT),
        };
  const pop = kind === "pop";
  const stroke = (active: boolean): CSSProperties => ({
    transformOrigin: "8px 8px",
    strokeDashoffset: active || pop ? 0 : 1,
    scale: active || !pop ? "1" : "0.3",
    opacity: active ? 1 : 0,
    ...run(
      pop ? ["scale", "opacity"] : ["stroke-dashoffset", "opacity"],
      active,
      time * (kind === "fill" ? 0.35 : 0.2),
      pop ? SPRING : SOFT,
    ),
  });
  return (
    <span
      className={cn(
        "relative grid size-(--mark) place-items-center rounded-[min(calc(var(--mark)*0.31),var(--btn-corner))] border border-(--btn-faint) bg-(--btn-well) text-(--btn-on)",
        lineAround,
        wrong && "border-(--btn-red)",
        kind !== "none" &&
          "transition-[scale,border-color] duration-150 ease-out group-active/choice:has-enabled:scale-88",
      )}
    >
      {children}
      <span aria-hidden className="absolute -inset-px rounded-[inherit] bg-(--btn-solid)" style={fill} />
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="relative size-[88%]"
      >
        <path d="m3.75 8.5 2.75 2.75 5.75-6.25" pathLength={1} strokeDasharray="1 2" style={stroke(on && !mixed)} />
        <path d="M4.25 8h7.5" pathLength={1} strokeDasharray="1 2" style={stroke(mixed)} />
      </svg>
    </span>
  );
}

/** A line that runs through every row of the words, from the first letter on. */
const Struck = ({ on, time, children }: { on: boolean; time: number; children: React.ReactNode }) => (
  <span
    className={cn(
      "bg-no-repeat bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_56%]",
      on && "text-(--btn-muted)",
    )}
    style={{
      backgroundSize: on ? "100% 1px" : "0% 1px",
      transition: time
        ? `background-size ${Math.round(time * 1.3)}ms ${SOFT} ${on ? Math.round(time * 0.3) : 0}ms, color ${time}ms`
        : "none",
    }}
  >
    {children}
  </span>
);
