"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { CloseButton } from "./close-button";
import { CircleCheckIcon, CircleXIcon, InfoIcon, WarningIcon } from "./parts/signs";
import { dress, panel, toneText } from "./parts/dress";

export type AlertProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** What kind of news it is. Danger is read out at once, the others when a screen reader has time. */
    tone?: "info" | "success" | "warning" | "danger";
    /** What happened, in a few words. */
    title?: ReactNode;
    /** What it means, or what to do about it. */
    children?: ReactNode;
    /** An icon of your own. `false` leaves it out. */
    icon?: ReactNode;
    /** A panel with a line around it, or a quiet fill. */
    variant?: "outline" | "soft";
    /** Something to press, such as a small Button. */
    action?: ReactNode;
    /** Adds a cross. Runs when it is pressed. */
    onClose?: () => void;
    /** What the cross is called, for screen readers. */
    closeLabel?: string;
  };

const signs = { info: InfoIcon, success: CircleCheckIcon, warning: WarningIcon, danger: CircleXIcon };
const fills = {
  info: "bg-(--btn-soft)",
  success: "bg-[color-mix(in_srgb,var(--btn-green)_13%,transparent)]",
  warning: "bg-[color-mix(in_srgb,var(--btn-amber)_13%,transparent)]",
  danger: "bg-[color-mix(in_srgb,var(--btn-red)_13%,transparent)]",
};

export function Alert({
  tone = "info",
  title,
  children,
  icon,
  variant = "outline",
  action,
  onClose,
  closeLabel = "Dismiss",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AlertProps) {
  const Sign = signs[tone];
  const alone = !title || !children;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 gap-3 p-3 text-start text-sm",
        variant === "outline"
          ? panel
          : "rounded-[min(1rem,var(--btn-corner))] border border-transparent bg-(--btn-soft)",
        alone && "items-center",
      )}
    >
      {icon !== false && (
        <span
          aria-hidden
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-[min(0.625rem,var(--btn-corner))] [&_svg]:size-4",
            fills[tone],
            toneText[tone],
          )}
        >
          {icon ?? <Sign />}
        </span>
      )}
      <div className={cn("min-w-0 flex-1", !alone && "pt-1.5", icon === false && "ps-1")}>
        {title && <p className="leading-5 font-medium tracking-[-0.005em] text-pretty">{title}</p>}
        {children && (
          <div className={cn("leading-normal text-pretty text-(--btn-muted)", title && "mt-0.5 pb-1")}>{children}</div>
        )}
      </div>
      {(action || onClose) && (
        <div className={cn("flex shrink-0 items-center gap-1.5", !alone && "h-8")}>
          {action}
          {onClose && <CloseButton size="small" variant="quiet" label={closeLabel} onClose={onClose} />}
        </div>
      )}
    </div>
  );
}
