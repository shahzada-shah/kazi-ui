"use client";

import { Children, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { buttonColors, useStill } from "./parts/button-parts";

export type AvatarStatus = "online" | "away" | "busy" | "offline";

export type AvatarProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** Who it is. Without a picture it shows the initials, and screen readers say it. */
    name?: string;
    /** The address of the picture. */
    src?: string;
    /** Shown in place of the initials, such as a sign for a team or an agent. */
    icon?: ReactNode;
    /** How wide and tall it is, in pixels. */
    size?: number;
    /** A dot at the edge: a full one, a half one, one with a line, or a ring, so it does not depend on color. */
    status?: AvatarStatus;
    /** What the dot means, for screen readers and in your language. Left out, it is the status. */
    statusLabel?: string;
    /** A slow ring of its own color around it, for someone who is talking or an agent at work. */
    active?: boolean;
    /** How the picture comes in once it has loaded: it clears up, fades, or is there at once. */
    loadMotion?: "clear" | "fade" | "none";
  };

/** The first letters of the first and the last word. */
export const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  // By character, so a letter with an accent or an emoji stays whole.
  return [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((word) => [...(word ?? "")][0] ?? "")
    .join("")
    .toLocaleUpperCase();
};

/** One of five shades, by the name, so people without a picture do not all look the same. */
const shade = (name: string): CSSProperties => {
  let sum = 7;
  for (const letter of name) sum = (sum * 31 + letter.codePointAt(0)!) >>> 0;
  return { backgroundColor: `color-mix(in srgb, var(--btn-tone) ${10 + (sum % 5) * 5}%, var(--btn-panel))` };
};

export function Avatar({
  name = "",
  src,
  icon,
  size = 40,
  status,
  statusLabel,
  active = false,
  loadMotion = "clear",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AvatarProps) {
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const kind = useStill(motion) ? "none" : loadMotion;
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  const pictured = Boolean(src) && failed !== src;
  const ready = pictured && loaded === src;
  const dot = Math.max(7, Math.round(size * 0.26));
  // The dot sits in a bite out of the picture, so it fits on any background.
  const bite =
    status &&
    `radial-gradient(circle ${dot / 2 + Math.max(1.5, size * 0.045)}px at calc(100% - ${dot / 2 + size * 0.015}px) calc(100% - ${dot / 2 + size * 0.015}px), transparent 97%, #000)`;
  const words = [name, status && (statusLabel ?? status)].filter(Boolean).join(", ");
  return (
    <span
      role={words ? "img" : undefined}
      aria-label={words || undefined}
      aria-hidden={words ? undefined : true}
      {...props}
      {...attributes}
      data-avatar=""
      className={cn(
        "relative inline-grid size-(--size) shrink-0 place-items-center rounded-(--btn-corner) align-middle text-[calc(var(--size)*0.35)] leading-none font-medium text-(--btn-tone) select-none",
        motion && "moves",
        className,
      )}
      style={
        {
          ...buttonColors(Boolean(theme), Boolean(accent)),
          "--size": `${size}px`,
          "--btn-corner": "min(var(--corner, 9999px), calc(var(--size) * 0.5))",
          ...accented,
          ...style,
        } as CSSProperties
      }
    >
      {active && (
        <span
          aria-hidden
          className="absolute -inset-[max(3px,calc(var(--size)*0.09))] animate-pulse rounded-[calc(var(--btn-corner)+max(3px,var(--size)*0.09))] border-[1.5px] border-(--btn-tone) opacity-60 motion-reduce:animate-none"
        />
      )}
      <span
        aria-hidden
        className="relative grid size-full place-items-center overflow-hidden rounded-[inherit] [&_svg]:size-[1.3em]"
        style={{ ...shade(name), maskImage: bite, WebkitMaskImage: bite }}
      >
        <span className={cn("col-start-1 row-start-1 flex", ready && "opacity-0")}>{icon ?? initials(name)}</span>
        {pictured && (
          <img
            key={src}
            // One that came before the page was ready does not say so again.
            ref={(image) => {
              if (image?.complete && image.naturalWidth) setLoaded(src);
            }}
            src={src}
            alt=""
            draggable={false}
            onLoad={() => setLoaded(src)}
            onError={() => setFailed(src)}
            className={cn(
              "col-start-1 row-start-1 size-full object-cover",
              !ready && "opacity-0",
              !ready && kind === "clear" && "scale-105 blur-[6px]",
              kind !== "none" && "transition-[opacity,filter,scale] duration-500 ease-out",
            )}
          />
        )}
        {/* A thin edge, so a pale picture ends somewhere on a pale page. */}
        <span className="absolute inset-0 rounded-[inherit] border border-(--btn-soft-hover)" />
      </span>
      {status && <Dot status={status} size={dot} />}
    </span>
  );
}

const dots: Record<AvatarStatus, string> = {
  online: "text-(--btn-green)",
  away: "text-(--btn-amber)",
  busy: "text-(--btn-red)",
  offline: "text-(--btn-muted)",
};

/** Each has a shape of its own. */
const Dot = ({ status, size }: { status: AvatarStatus; size: number }) => (
  <svg
    viewBox="0 0 10 10"
    width={size}
    height={size}
    aria-hidden
    className={cn("absolute right-[1.5%] bottom-[1.5%]", dots[status])}
  >
    {status === "offline" || status === "away" ? (
      <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
    ) : (
      <circle cx="5" cy="5" r="5" fill="currentColor" />
    )}
    {status === "away" && <path d="M5 1a4 4 0 0 1 0 8Z" fill="currentColor" />}
    {status === "busy" && <path d="M2.75 5h4.5" stroke="var(--btn-panel)" strokeWidth="1.6" strokeLinecap="round" />}
  </svg>
);

export type AvatarGroupProps = ComponentProps<"span"> &
  Look & {
    /** The avatars. */
    children?: ReactNode;
    /** How many show. The rest become a number. */
    max?: number;
    /** How many there are in all, when you only have some of them at hand. */
    total?: number;
    /** How wide they are, in pixels. Give the avatars the same. */
    size?: number;
    /** What they have in common, for screen readers. */
    label?: string;
    /** They move apart under the pointer, so each can be seen. */
    spread?: boolean;
  };

export function AvatarGroup({
  children,
  max = 4,
  total,
  size = 40,
  label,
  spread = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AvatarGroupProps) {
  const list = Children.toArray(children);
  // One more takes the room of the number, so a lone "+1" never shows.
  const fits = list.length <= max && (total === undefined || total <= list.length);
  const shown = fits ? list : list.slice(0, Math.max(1, max - 1));
  const rest = (total ?? list.length) - shown.length;
  const still = useStill(motion);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  // Each one takes a bite out of the one before, which looks right on any background.
  const round = corners === undefined || corners === "pill";
  const gap = Math.max(1.5, size * 0.05);
  const lap = size * 0.18;
  const mask = `radial-gradient(circle ${size / 2 + gap}px at calc(100% + ${size / 2}px - var(--lap)), transparent 98%, #000)`;
  const piece = cn(
    "inline-flex shrink-0 rtl:-scale-x-100 [&>*]:rtl:-scale-x-100",
    !still && "transition-[margin,--lap] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    round && "not-last:[-webkit-mask-image:var(--bite)] not-last:[mask-image:var(--bite)]",
  );
  return (
    <span
      role="group"
      aria-label={label}
      {...props}
      {...attributes}
      className={cn(
        "inline-flex max-w-full align-middle text-(--btn-tone) [--lap:var(--rest)]",
        spread && "hover:[--lap:var(--near)]",
        className,
      )}
      style={
        {
          ...buttonColors(Boolean(theme), Boolean(accent)),
          "--rest": round ? `${lap}px` : "-4px",
          "--near": round ? `${size * 0.1}px` : "-6px",
          "--bite": mask,
          ...accented,
          ...style,
        } as CSSProperties
      }
    >
      {shown.map((child, index) => (
        <span key={index} className={cn(piece, "not-last:me-[calc(var(--lap)*-1)]")}>
          {child}
        </span>
      ))}
      {rest > 0 && (
        <span className={piece}>
          <span
            role="img"
            aria-label={`${rest} more`}
            className="inline-grid place-items-center rounded-[min(var(--corner,9999px),50%)] border border-(--btn-line) bg-(--btn-shell) font-mono tracking-tight text-(--btn-muted) tabular-nums"
            style={{ width: size, height: size, fontSize: size * (rest > 99 ? 0.28 : 0.34) }}
          >
            +{rest}
          </span>
        </span>
      )}
    </span>
  );
}
