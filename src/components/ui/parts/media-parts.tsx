"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Seconds the way a player writes them: `4:05`, or `1:02:09`. */
export const writeSeconds = (seconds: number) => {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const two = (part: number) => String(part).padStart(2, "0");
  return whole < 3600
    ? `${Math.floor(whole / 60)}:${two(whole % 60)}`
    : `${Math.floor(whole / 3600)}:${two(Math.floor((whole % 3600) / 60))}:${two(whole % 60)}`;
};

/** A button on a film, which is dark in either mode. */
export const filmTool = "text-white/80 hover:bg-white/15 hover:text-white";

type SeekLineProps = {
  label: string;
  value: number;
  max: number;
  step?: number;
  /** How much is loaded, from 0 to 1. */ loaded?: number;
  text: string;
  disabled?: boolean;
  onChange: (to: number) => void;
  /** On a film it is white. Elsewhere it has the colors of the page. */ plain?: boolean;
  className?: string;
  children?: ReactNode;
};

/** A thin line to seek along. The real slider lies over it, for the pointer, the keys and screen readers. */
export function SeekLine({
  label,
  value,
  max,
  step = 0.1,
  loaded = 0,
  text,
  disabled,
  onChange,
  plain = false,
  className,
  children,
}: SeekLineProps) {
  const part = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <span className={cn("relative flex h-5 min-w-0 items-center", className)}>
      <span
        aria-hidden
        className={cn("relative h-1 w-full overflow-hidden rounded-full", plain ? "bg-(--btn-on-soft)" : "bg-white/25")}
      >
        <span
          className={cn("absolute inset-y-0 start-0", plain ? "bg-(--btn-soft-hover)" : "bg-white/30")}
          style={{ width: `${loaded * 100}%` }}
        />
        <span
          className={cn("absolute inset-y-0 start-0", plain ? "bg-(--btn-solid)" : "bg-white")}
          style={{ width: `${part * 100}%` }}
        />
      </span>
      {children}
      <input
        type="range"
        aria-label={label}
        aria-valuetext={text}
        min={0}
        max={max}
        step={step}
        value={Math.min(max, value)}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute size-3 -translate-x-1/2 rounded-full rtl:translate-x-1/2 peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-solid",
          plain
            ? "border border-(--btn-solid) bg-(--btn-panel) peer-focus-visible:outline-(--btn-muted)"
            : "bg-white peer-focus-visible:outline-white",
        )}
        style={{ insetInlineStart: `${part * 100}%` }}
      />
    </span>
  );
}
