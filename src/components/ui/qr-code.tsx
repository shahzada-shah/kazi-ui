"use client";

import { useMemo, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { qrCode } from "./parts/qr";
import { dress, panel } from "./parts/dress";

export type QrCodeProps = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** What is in it, such as an address. Up to 666 bytes. */
    value?: string;
    /** Says what it opens, for people who cannot scan it. Left out, it is the value. */
    label?: string;
    /** A line under it. */
    caption?: ReactNode;
    /** 128, 176 or 240 pixels wide. */
    size?: ButtonSize;
    /** Dots, or squares that touch. */
    dots?: "square" | "round";
    /** A panel around it, or none. */
    variant?: "card" | "plain";
  };

const sizes = { small: "w-32", medium: "w-44", large: "w-60" };
/** The light edge a camera needs around it. */
const EDGE = 4;

export function QrCode({
  value = "",
  label,
  caption,
  size = "medium",
  dots = "square",
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: QrCodeProps) {
  const rows = useMemo(() => qrCode(value), [value]);
  const side = rows ? rows.length + EDGE * 2 : 1;
  const path = useMemo(
    () =>
      rows
        ?.map((row, y) =>
          row
            .map((on, x) =>
              on
                ? dots === "round"
                  ? `M${x + EDGE + 0.06} ${y + EDGE + 0.5}a.44 .44 0 1 0 .88 0a.44 .44 0 1 0-.88 0`
                  : `M${x + EDGE} ${y + EDGE}h1v1h-1z`
                : "",
            )
            .join(""),
        )
        .join(""),
    [rows, dots],
  );
  return (
    <figure
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "max-w-full text-center", sizes[size])}
    >
      <div className={cn("overflow-clip", variant === "card" && cn(panel, "p-1"))}>
        {rows ? (
          // Dark on light in both modes, since not every camera reads it the other way around.
          <svg
            viewBox={`0 0 ${side} ${side}`}
            role="img"
            aria-label={label ?? value}
            shapeRendering={dots === "square" ? "crispEdges" : undefined}
            className="block h-auto w-full rounded-[min(0.6875rem,var(--btn-corner))] bg-white text-black"
          >
            <path d={path} fill="currentColor" />
          </svg>
        ) : (
          <p role="alert" className="grid aspect-square place-items-center p-4 text-[0.8125rem] text-(--btn-red)">
            Too long for a QR code
          </p>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
