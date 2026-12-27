"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { buttonColors, Count, fact, Stack, useStill } from "./button-parts";
import { readPace } from "./choice-parts";
import type { ProgressBaseProps } from "./progress-props";

const bars = { small: "[--thick:0.125rem]", medium: "[--thick:0.375rem]", large: "[--thick:0.625rem]" };
const rings = { small: 32, medium: 56, large: 96 };

export function ProgressBase({
  value,
  max = 1,
  label,
  hint,
  shows = "percent",
  variant = "bar",
  size = "medium",
  steps,
  state = "running",
  fillMotion = "glide",
  fillSpeed = "slow",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  bar,
  side,
  piece,
  ...props
}: ProgressBaseProps & {
  /** Drawn in place of the filled part. */
  bar?: ReactNode;
  /** Shown before the number at the end. */
  side?: ReactNode;
  /** Shapes each piece of the bar, in place of its round ends. */
  piece?: CSSProperties;
}) {
  const own = useId();
  const base = id ?? own;
  const still = useStill(motion);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  const known = value !== undefined || state === "done";
  const part = state === "done" ? 1 : Math.min(1, Math.max(0, (value ?? 0) / (max || 1)));
  const time = still || fillMotion === "none" ? 0 : readPace(fillSpeed);
  const ease = fillMotion === "spring" ? "cubic-bezier(0.34, 1.4, 0.64, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)";
  const move = (name: string): CSSProperties => ({
    transition: time ? `${name} ${time}ms ${ease}, background-color 300ms, stroke 300ms` : "none",
  });
  const fill = state === "failed" ? "bg-(--btn-red)" : "bg-(--btn-solid)";
  const ended = state !== "running";

  const number =
    shows === "none" || !known ? null : shows === "count" ? (
      <span className="whitespace-nowrap tabular-nums">
        <Count value={value ?? max} still={still} locale={locale} /> / {new Intl.NumberFormat(locale).format(max)}
      </span>
    ) : (
      <span dir="ltr" className="inline-flex tabular-nums">
        <Count value={Math.floor(part * 100 + 1e-9)} still={still} locale={locale} />%
      </span>
    );
  const sign = <Mark failed={state === "failed"} drawn={ended} still={still} />;
  const read = {
    role: "progressbar",
    "aria-label": label ? undefined : (props["aria-label"] ?? "Progress"),
    "aria-labelledby": label ? `${base}-label` : undefined,
    "aria-describedby": hint ? `${base}-hint` : undefined,
    "aria-valuemin": 0,
    "aria-valuemax": known ? max : undefined,
    "aria-valuenow": known ? part * max : undefined,
    "aria-valuetext": known
      ? state === "failed"
        ? "Failed"
        : shows === "count"
          ? `${value ?? max} / ${max}`
          : `${Math.floor(part * 100 + 1e-9)}%`
      : undefined,
  } as const;
  const frame = {
    ...props,
    "aria-label": undefined,
    ...attributes,
    id: base,
    style: { ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style },
  };

  if (variant === "ring") {
    const across = rings[size];
    const thick = size === "small" ? 2.5 : size === "medium" ? 3 : 4;
    const radius = (across - thick) / 2;
    return (
      <div
        {...frame}
        className={cn(
          "inline-flex min-w-0 items-center gap-3 text-start align-middle text-sm text-(--btn-text)",
          className,
        )}
      >
        <div {...read} className="relative grid shrink-0 place-items-center" style={{ width: across, height: across }}>
          <svg
            viewBox={`0 0 ${across} ${across}`}
            fill="none"
            strokeWidth={thick}
            aria-hidden
            className={cn(
              "col-start-1 row-start-1 size-full -rotate-90",
              !known && "animate-spin [animation-duration:1.1s] motion-reduce:[animation-duration:3s]",
            )}
          >
            <circle cx={across / 2} cy={across / 2} r={radius} className="stroke-(--btn-soft-hover)" />
            <circle
              cx={across / 2}
              cy={across / 2}
              r={radius}
              pathLength={1}
              strokeDasharray="1 2"
              strokeLinecap="round"
              className={state === "failed" ? "stroke-(--btn-red)" : "stroke-(--btn-solid)"}
              style={{
                strokeDashoffset: known ? 1 - part : 0.72,
                opacity: known && part === 0 ? 0 : 1,
                ...move("stroke-dashoffset"),
              }}
            />
          </svg>
          {size !== "small" && (
            <span
              aria-hidden
              className={cn(
                "col-start-1 row-start-1 font-mono tracking-tight",
                size === "medium" ? "text-[0.6875rem]" : "text-lg",
              )}
            >
              <Stack
                at={ended ? 1 : 0}
                still={still}
                items={[
                  number,
                  <span key="sign" className="flex text-[1.6em]">
                    {sign}
                  </span>,
                ]}
              />
            </span>
          )}
        </div>
        {(label || hint) && (
          <div className="min-w-0">
            {label && (
              <p id={`${base}-label`} className="font-medium text-pretty">
                {label}
              </p>
            )}
            {(hint || side) && (
              <p
                id={`${base}-hint`}
                className={cn("text-pretty", state === "failed" ? "text-(--btn-red)" : "text-(--btn-muted)")}
              >
                {hint}
                {side}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  const pieces = steps && steps > 1 ? Math.floor(steps) : 1;
  return (
    <div {...frame} className={cn("w-full min-w-0 text-start text-sm text-(--btn-text)", bars[size], className)}>
      {(label || number || side) && (
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <span id={`${base}-label`} className="min-w-0 truncate font-medium tracking-[-0.005em]">
            {label}
          </span>
          <span aria-hidden className={cn("flex shrink-0 items-baseline gap-2 text-(--btn-muted)", fact)}>
            {side}
            {ended ? (
              <Stack
                at={1}
                still={still}
                className="justify-items-end"
                items={[
                  number,
                  <span
                    key="sign"
                    className={cn("flex text-base", state === "failed" ? "text-(--btn-red)" : "text-(--btn-tone)")}
                  >
                    {sign}
                  </span>,
                ]}
              />
            ) : (
              number
            )}
          </span>
        </div>
      )}
      <div {...read} className={cn("flex h-(--thick) rtl:-scale-x-100", pieces > 1 ? "gap-1" : "")}>
        {bar ??
          Array.from({ length: pieces }, (_, index) => {
            const filled = Math.min(1, Math.max(0, part * pieces - index));
            return (
              <span
                key={index}
                className={cn(
                  "relative h-full min-w-0 flex-1 overflow-hidden bg-(--btn-soft-hover)",
                  !piece && "rounded-(--btn-corner)",
                )}
                style={piece}
              >
                {known ? (
                  // It slides in whole, so its round end keeps its shape.
                  <span
                    className={cn("absolute inset-0 rounded-[inherit]", fill)}
                    style={{ translate: `${(filled - 1) * 100}% 0`, ...move("translate") }}
                  />
                ) : (
                  <span
                    className={cn(
                      "absolute inset-y-0 start-0 w-2/5 rounded-[inherit]",
                      fill,
                      still
                        ? "animate-pulse [animation-duration:2.4s]"
                        : "animate-[look-pass_1.5s_cubic-bezier(0.45,0,0.3,1)_infinite]",
                    )}
                    style={{ animationDelay: `${index * 90}ms` }}
                  />
                )}
              </span>
            );
          })}
      </div>
      {hint && (
        <p
          id={`${base}-hint`}
          className={cn(
            "mt-2 text-[0.8125rem] text-pretty",
            state === "failed" ? "text-(--btn-red)" : "text-(--btn-muted)",
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/** A check or a cross that draws itself at the end. */
const Mark = ({ failed, drawn, still }: { failed: boolean; drawn: boolean; still: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className="size-[1em]"
  >
    <path
      d={failed ? "m4.5 4.5 7 7M11.5 4.5l-7 7" : "m3.5 8.5 3 3 6-6.75"}
      pathLength={1}
      strokeDasharray="1 2"
      style={{
        strokeDashoffset: drawn ? 0 : 1,
        transition: still ? "none" : "stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
      }}
    />
  </svg>
);
