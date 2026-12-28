"use client";

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { buttonColors, Count, edged, useStill } from "./parts/button-parts";
import { CloseButton } from "./close-button";

export type BadgeProps = ComponentProps<"span"> &
  Look & {
    /** What it says, in a word or two. */
    children?: ReactNode;
    /** What kind of news it is. Neutral has no color. Violet, teal and pink say nothing about good or bad: they tell kinds apart. */
    tone?: "neutral" | "live" | "violet" | "teal" | "pink" | "success" | "warning" | "danger";
    /** How much it stands out. Plain is only words, with a dot or an icon. */
    variant?: "soft" | "solid" | "outline" | "plain";
    /** How large it is. */
    size?: "small" | "medium" | "large";
    /** A small icon before the words. */
    icon?: ReactNode;
    /** A dot before the words. */
    dot?: boolean;
    /** The dot breathes slowly, for something going on right now. */
    live?: boolean;
    /** A number, which rolls when it changes. */
    count?: number;
    /** The most it counts to. Above that it says 99+. */
    max?: number;
    /** What it sits on, at the top corner, such as a button. Without words or a count it is only a dot there. */
    on?: ReactNode;
    /** What it means, for screen readers, such as "4 unread". */
    label?: string;
    /** Adds a cross. Runs when it is pressed. */
    onRemove?: () => void;
    /** What the cross is called, for screen readers. */
    removeLabel?: string;
  };

const sizes = {
  small: "h-5 px-1.5 text-[0.6875rem] gap-1 [--side:1.25rem]",
  medium: "h-6 px-2 text-xs gap-1.5 [--side:1.5rem]",
  large: "h-7 px-2.5 text-[0.8125rem] gap-1.5 [--side:1.75rem]",
};

const variants = {
  soft: "border border-[color-mix(in_srgb,var(--badge-text)_16%,transparent)] bg-(--badge-surface) text-(--badge-text)",
  solid: "bg-(--badge-solid,var(--badge-text)) text-(--badge-on)",
  outline: cn(edged, "text-(--btn-tone) [--fill:var(--btn-panel)]"),
  plain: "px-0 text-(--badge-text)",
};

const colored = (tone: string, color: string) =>
  ({
    "--badge-text": color,
    "--badge-surface": `var(--${tone}-surface, color-mix(in srgb, var(--badge-text) 14%, transparent))`,
    "--badge-on": "var(--btn-panel)",
  }) as CSSProperties;
const tones: Record<NonNullable<BadgeProps["tone"]>, CSSProperties> = {
  neutral: {
    "--badge-text": "var(--btn-tone)",
    "--badge-surface": "var(--btn-soft-hover)",
    "--badge-solid": "var(--btn-solid)",
    "--badge-on": "var(--btn-on)",
  } as CSSProperties,
  live: colored("live", "var(--btn-live)"),
  violet: colored("violet", "var(--btn-hue-2)"),
  teal: colored("teal", "var(--btn-hue-3)"),
  pink: colored("pink", "var(--btn-hue-4)"),
  success: colored("success", "var(--btn-green)"),
  warning: colored("warning", "var(--btn-amber)"),
  danger: colored("danger", "var(--btn-red)"),
};

export function Badge({
  children,
  tone = "neutral",
  variant,
  size = "medium",
  icon,
  dot = false,
  live = false,
  count,
  max = 99,
  on,
  label,
  onRemove,
  removeLabel,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BadgeProps) {
  const still = useStill(motion);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  const pinned = on !== undefined;
  const looks = variant ?? (pinned ? "solid" : "soft");
  const only = pinned && children === undefined && count === undefined;
  const hidden = pinned && count === 0;
  const colors = looks === "outline" && "text-(--badge-text)";
  const point = (
    <span aria-hidden className={cn("relative size-1.5 shrink-0 rounded-full bg-current", colors)}>
      {/* A ring goes out from it, for something that is going on right now. */}
      {live && (
        <span className="absolute inset-0 animate-ping rounded-[inherit] bg-current [animation-duration:1.8s] motion-reduce:animate-none" />
      )}
    </span>
  );

  const badge = (
    <span
      {...props}
      {...attributes}
      className={cn(
        "inline-flex max-w-full items-center justify-center rounded-(--btn-corner) align-middle font-medium tracking-[-0.005em] whitespace-nowrap tabular-nums [&_svg]:size-[1.15em] [&_svg]:shrink-0",
        sizes[pinned ? "small" : size],
        variants[looks],
        // A number alone is as wide as it is tall, or wider.
        count !== undefined && children === undefined && "min-w-(--side)",
        pinned &&
          "pointer-events-none absolute end-0 top-0 z-1 translate-x-[36%] -translate-y-[36%] rtl:-translate-x-[36%] [--side:1.125rem] h-4.5 px-1.25",
        pinned && !still && "transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.7,0.64,1)]",
        hidden && "scale-0 opacity-0",
        only && "size-2.5 min-w-0 p-0 translate-x-[20%] -translate-y-[20%]",
        onRemove && "pe-0.5",
        className,
      )}
      style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...tones[tone], ...accented, ...style }}
    >
      {label && <span className="sr-only">{label}</span>}
      <span aria-hidden={label ? true : undefined} className="contents">
        {only && live && (
          <span className="size-full animate-pulse rounded-full bg-(--btn-panel) opacity-40 [animation-duration:1.8s] motion-reduce:animate-none" />
        )}
        {(dot || (live && !only)) && point}
        {icon && <span className={cn("contents", colors)}>{icon}</span>}
        {children !== undefined && <span className="truncate">{children}</span>}
        {count !== undefined &&
          (count > max ? (
            <span className={cn(children !== undefined && "opacity-65")}>{max}+</span>
          ) : (
            <span className={cn("flex", children !== undefined && "opacity-65")}>
              <Count value={count} still={still} />
            </span>
          ))}
      </span>
      {onRemove && (
        <CloseButton
          size="small"
          variant="quiet"
          label={removeLabel ?? "Remove"}
          onClose={onRemove}
          className="-ms-1 text-current opacity-70 [--btn:1.25rem] hover:opacity-100 hover:text-current"
        />
      )}
    </span>
  );
  if (!pinned) return badge;
  return (
    <span data-kazi="" className="relative inline-flex align-middle">
      {on}
      {badge}
    </span>
  );
}
