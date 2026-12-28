"use client";

import type { ComponentProps, ReactNode } from "react";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { fact, useStill } from "./parts/button-parts";
import { dress, panel } from "./parts/dress";

export type UsageQuotaProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** How much is used. */
    used?: number;
    /** How much there is. */
    limit?: number;
    /** What is counted, such as `Messages`. */
    label?: string;
    /** When it starts again from nothing: a time with its zone, such as `2026-07-01T00:00:00Z`. */
    resets?: string | number | Date;
    /** From how full it warns, from 0 to 1. */
    warnAt?: number;
    /** From how full it is urgent. */
    dangerAt?: number;
    /** What people can do about it, such as get more. */
    action?: { label: string; href?: string; onClick?: () => void };
    /** Writes an amount. */
    format?: (amount: number) => string;
    /** A panel with a line around it, or only what is in it. */
    variant?: "card" | "plain";
    /** The words it uses. */
    labels?: Partial<typeof words>;
    /** The language of its numbers and times. */
    locale?: string;
  };

const words = { left: "left", near: "Almost used up", none: "Used up", resets: "Starts again", soon: "in a moment" };

export function UsageQuota({
  used = 0,
  limit = 0,
  label = "Usage",
  resets,
  warnAt = 0.8,
  dangerAt = 0.95,
  action,
  format,
  variant = "card",
  labels,
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: UsageQuotaProps) {
  const say = { ...words, ...labels };
  const still = useStill(motion);
  const now = useNow(resets === undefined ? 0 : 30000);
  const write = format ?? ((amount: number) => new Intl.NumberFormat(locale).format(amount));
  const part = limit > 0 ? used / limit : 0;
  const level = part >= dangerAt ? "danger" : part >= warnAt ? "warning" : "calm";
  // On the server nobody knows how long it still is, so it says the day first.
  const when = (): ReactNode => {
    if (resets === undefined) return null;
    const at = new Date(resets);
    if (now === null)
      return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(at);
    const minutes = Math.round((at.getTime() - now) / 60000);
    if (minutes < 1) return say.soon;
    const [amount, unit] =
      minutes < 60
        ? ([minutes, "minute"] as const)
        : minutes < 1440
          ? ([Math.round(minutes / 60), "hour"] as const)
          : ([Math.round(minutes / 1440), "day"] as const);
    return new Intl.RelativeTimeFormat(locale, { numeric: "always" }).format(amount, unit);
  };
  const state = level === "calm" ? `${write(Math.max(0, limit - used))} ${say.left}` : part >= 1 ? say.none : say.near;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        variant === "card" && cn(panel, "p-4"),
        "w-full min-w-0 text-start text-sm",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate font-medium">{label}</p>
        <p aria-hidden className={cn("shrink-0 whitespace-nowrap", fact)}>
          {write(used)}
          <span className="text-(--btn-muted)"> / {write(limit)}</span>
        </p>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${write(used)} of ${write(limit)} used`}
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-(--btn-on-soft)"
      >
        <span
          className={cn(
            "block h-full origin-left rounded-full rtl:origin-right",
            level === "danger" ? "bg-(--btn-red)" : level === "warning" ? "bg-(--btn-amber)" : "bg-(--btn-live)",
            !still && "transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, part))})` }}
        />
      </div>
      <div className="mt-2.5 flex min-h-5 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[0.8125rem] text-(--btn-muted)">
        <p>
          <span
            role="status"
            className={cn(
              level === "danger" && "font-medium text-(--btn-red)",
              level === "warning" && "font-medium text-(--btn-amber)",
            )}
          >
            {state}
          </span>
          {resets !== undefined && (
            <span>
              . {say.resets} <time dateTime={new Date(resets).toISOString()}>{when()}</time>.
            </span>
          )}
        </p>
        {action && (
          <Button
            {...{ accent, theme, motion, corners }}
            size="small"
            variant={level === "calm" ? "quiet" : "soft"}
            href={action.href}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}
