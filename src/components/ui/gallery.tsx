"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type GalleryItem = {
  /** The address of the picture. */
  src: string;
  /** What it shows, for people who cannot see it. */
  alt: string;
  /** A line under it. */
  caption?: ReactNode;
  /** Makes it a link. */
  href?: string;
};

export type GalleryProps = Omit<ComponentProps<"ul">, "children"> &
  Look & {
    /** The pictures, in order. */
    items?: readonly GalleryItem[];
    /** The least a picture is wide, in pixels. As many as fit stand beside each other. */
    minWidth?: number;
    /** The shape of each one, such as `1 / 1`. What does not fit is cut off. */
    ratio?: string;
    /** The space between them. */
    gap?: "small" | "medium" | "large";
    /** What the pictures are, for screen readers. */
    label?: string;
  };

const gaps = { small: "gap-2", medium: "gap-4", large: "gap-6" };

export function Gallery({
  items = [],
  minWidth = 180,
  ratio = "4 / 3",
  gap = "medium",
  label,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: GalleryProps) {
  const dressed = dress(
    { accent, theme, motion, corners, className, style },
    "grid w-full list-none text-start",
    gaps[gap],
  );
  return (
    <ul
      role="list"
      aria-label={label}
      {...props}
      {...dressed}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minWidth}px), 1fr))`, ...dressed.style }}
    >
      {items.map(({ src, alt, caption, href }, index) => {
        const picture = (
          <span
            className="relative block overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft)"
            style={{ aspectRatio: ratio }}
          >
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              className={cn(
                "block size-full object-cover",
                href && "transition-opacity duration-150 group-hover/picture:opacity-85",
              )}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)"
            />
          </span>
        );
        return (
          <li key={index} className="min-w-0">
            <figure>
              {href ? (
                <a href={href} className={cn("group/picture block rounded-[min(0.75rem,var(--btn-corner))]", line)}>
                  {picture}
                </a>
              ) : (
                picture
              )}
              {caption && (
                <figcaption className="mt-2 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
                  {caption}
                </figcaption>
              )}
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
