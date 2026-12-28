import { cn } from "@/lib/cn";

/** Where a reading stops being normal. Leave out the ones you do not have. */
export type Limits = {
  /** Under this it is very low. */
  lowLow?: number;
  /** Under this it is low. */
  low?: number;
  /** Over this it is high. */
  high?: number;
  /** Over this it is very high. */
  highHigh?: number;
};
export type LimitState = "normal" | "low" | "lowLow" | "high" | "highHigh" | "none";
export type AlarmPriority = "urgent" | "high" | "medium" | "low";

export const limitWords: Record<LimitState, string> = {
  normal: "Normal",
  low: "Low",
  lowLow: "Very low",
  high: "High",
  highHigh: "Very high",
  none: "No reading",
};

/** A limit counts once it is reached. */
export function limitState(value: number | null | undefined, { lowLow, low, high, highHigh }: Limits): LimitState {
  if (value === null || value === undefined || Number.isNaN(value)) return "none";
  if (highHigh !== undefined && value >= highHigh) return "highHigh";
  if (lowLow !== undefined && value <= lowLow) return "lowLow";
  if (high !== undefined && value >= high) return "high";
  if (low !== undefined && value <= low) return "low";
  return "normal";
}

/** Gray while all is well. */
export const limitTone: Record<LimitState, string> = {
  normal: "text-(--btn-tone)",
  none: "text-(--btn-muted)",
  low: "text-(--btn-amber)",
  high: "text-(--btn-amber)",
  lowLow: "text-(--btn-red)",
  highHigh: "text-(--btn-red)",
};

const shapes: Record<AlarmPriority, string> = {
  urgent: "M2 2H14V14H2Z",
  high: "M8 1.5L15 14H1Z",
  medium: "M1 2H15L8 14.5Z",
  low: "M8 3A5 5 0 1 1 8 13A5 5 0 1 1 8 3Z",
};
const tones: Record<AlarmPriority, string> = {
  urgent: "text-(--btn-red)",
  high: "text-(--btn-amber)",
  medium: "text-(--btn-tone)",
  low: "text-(--btn-muted)",
};

/** Each priority has a shape of its own, so nobody needs the color. Filled is new, and an outline has been seen. */
export function AlarmMark({
  priority,
  filled = true,
  className,
}: {
  priority: AlarmPriority;
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width="14"
      height="14"
      viewBox="0 0 16 16"
      className={cn("shrink-0", tones[priority], className)}
      strokeLinejoin="round"
    >
      <path
        d={shapes[priority]}
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity={filled ? 1 : 0}
        className="transition-[fill-opacity] duration-200 motion-reduce:transition-none"
      />
    </svg>
  );
}

export const limitPriority = (state: LimitState): AlarmPriority | undefined =>
  state === "highHigh" || state === "lowLow" ? "urgent" : state === "high" || state === "low" ? "high" : undefined;
