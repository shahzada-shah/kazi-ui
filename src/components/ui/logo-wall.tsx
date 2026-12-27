"use client";

import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Marquee } from "./marquee";
import { line } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type WallLogo = {
  /** Whose logo it is. */
  name: string;
  /** Its picture, with nothing behind it. */
  src?: string;
  /** A drawing of yours in place of a picture. It takes the color of the words. */
  logo?: ReactNode;
  href?: string;
  /** Makes one a little larger or smaller, so that all look alike. Wide words need less, small signs more. */
  scale?: number;
};
export type LogoWallProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The logos. */
    logos?: readonly WallLogo[];
    /** In a grid, in a grid with fine lines, or passing by in one row. */
    variant?: "grid" | "lines" | "moving";
    /** The most that stand beside each other. */
    columns?: 2 | 3 | 4 | 5 | 6;
    /** How high they are, in pixels. */
    height?: number;
    /** Keeps the colors of the pictures. */
    colors?: boolean;
    /** What they have in common, for screen readers. */
    label?: string;
  };

const NONE: readonly WallLogo[] = [];
const widths = {
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-3",
  4: "@md:grid-cols-3 @2xl:grid-cols-4",
  5: "@md:grid-cols-3 @2xl:grid-cols-5",
  6: "@md:grid-cols-3 @2xl:grid-cols-6",
};

/** Paints a picture in one color. When its address does not allow that, it stays as it is, in gray. */
function Painted({ src, name, height, colors }: { src: string; name: string; height: number; colors: boolean }) {
  const [plain, setPlain] = useState(colors);
  if (plain)
    return (
      <img
        src={src}
        alt={name}
        className={cn("block w-auto max-w-full object-contain", !colors && "grayscale")}
        style={{ height }}
      />
    );
  const paint = `url("${src.replace(/["\\]/g, "\\$&")}") center / contain no-repeat`;
  return (
    <span className="relative block max-w-full">
      {/* It gives the size and the name, and says whether the picture may be used as a stencil. */}
      <img
        src={src}
        alt={name}
        crossOrigin="anonymous"
        onError={() => setPlain(true)}
        className="block w-auto max-w-full object-contain opacity-0"
        style={{ height }}
      />
      <span aria-hidden className="absolute inset-0 bg-current" style={{ mask: paint, WebkitMask: paint }} />
    </span>
  );
}

export function LogoWall({
  logos = NONE,
  variant = "grid",
  columns = 4,
  height = 28,
  colors = false,
  label = "Used by",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: LogoWallProps) {
  const one = ({ name, src, logo, href, scale = 1 }: WallLogo) => {
    const size = Math.round(height * scale);
    const sign = src ? (
      <Painted key={src} src={src} name={name} height={size} colors={colors} />
    ) : logo ? (
      <span
        role="img"
        aria-label={name}
        className="flex items-center [&_svg]:h-(--tall) [&_svg]:w-auto"
        style={{ "--tall": `${size}px` } as CSSProperties}
      >
        {logo}
      </span>
    ) : (
      <span className="font-medium tracking-[-0.02em] whitespace-nowrap" style={{ fontSize: Math.round(size * 0.65) }}>
        {name}
      </span>
    );
    const shape = "flex max-w-full items-center justify-center text-(--btn-muted) transition-colors duration-150";
    return href ? (
      <a
        href={href}
        className={cn(shape, "rounded-[min(0.375rem,var(--btn-corner))] no-underline hover:text-(--btn-tone)", line)}
      >
        {sign}
      </a>
    ) : (
      <span className={shape}>{sign}</span>
    );
  };
  if (variant === "moving")
    return (
      <Marquee {...props} {...{ accent, theme, motion, corners, className, style }} label={label} gap={56}>
        {logos.map((logo) => (
          <span key={logo.name}>{one(logo)}</span>
        ))}
      </Marquee>
    );
  const lines = variant === "lines";
  return (
    <div {...props} {...dress({ accent, theme, motion, corners, className, style }, "@container w-full min-w-0")}>
      <ul
        role="list"
        aria-label={label}
        className={cn(
          "m-0 grid list-none grid-cols-2 p-0",
          widths[columns],
          lines ? "overflow-clip rounded-[min(1rem,var(--btn-corner))] border border-(--btn-line)" : "gap-x-10 gap-y-8",
        )}
      >
        {logos.map((logo) => (
          <li
            key={logo.name}
            className={cn(
              "grid min-w-0 place-items-center",
              lines && "-me-px -mb-px border-e border-b border-(--btn-line) p-4",
            )}
            style={{ minHeight: lines ? height * 2 + 32 : height }}
          >
            {one(logo)}
          </li>
        ))}
      </ul>
    </div>
  );
}
