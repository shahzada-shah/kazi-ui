"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type DeviceMockupProps = ComponentProps<"div"> &
  Look & {
    /** The address of a picture of the screen. */
    src?: string;
    /** What it shows, for screen readers. */
    alt?: string;
    /** Something of your own on the screen, in place of a picture. */
    children?: ReactNode;
    /** 200, 260 or 320 pixels wide. */
    size?: ButtonSize;
    /** Leaves out the camera at the top. */
    hideCamera?: boolean;
  };

const sizes = { small: "w-50", medium: "w-65", large: "w-80" };

/** Every measure goes by how wide it is, so it looks the same in any size. */
export function DeviceMockup({
  src,
  alt = "",
  children,
  size = "medium",
  hideCamera = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: DeviceMockupProps) {
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "@container relative max-w-full text-start",
        sizes[size],
      )}
    >
      <span
        aria-hidden
        className="absolute top-[22%] -start-px h-[7%] w-0.5 -translate-x-full rounded-s-sm bg-(--btn-faint) rtl:translate-x-full"
      />
      <span
        aria-hidden
        className="absolute top-[31%] -start-px h-[7%] w-0.5 -translate-x-full rounded-s-sm bg-(--btn-faint) rtl:translate-x-full"
      />
      <span
        aria-hidden
        className="absolute top-[25%] -end-px h-[11%] w-0.5 translate-x-full rounded-e-sm bg-(--btn-faint) rtl:-translate-x-full"
      />
      <div className="rounded-[17cqw] border border-(--btn-faint) bg-(--btn-shell) p-[3cqw]">
        <div className="relative aspect-[9/19.5] overflow-clip rounded-[14cqw] border border-(--btn-line) bg-(--btn-panel)">
          {children ? (
            <div className="size-full overflow-hidden">{children}</div>
          ) : (
            src && <img src={src} alt={alt} className="block size-full object-cover object-top" />
          )}
          {!hideCamera && (
            <span
              aria-hidden
              className={cn("absolute inset-x-0 top-[2.6cqw] mx-auto h-[7.5cqw] w-[26cqw] rounded-full bg-black")}
            />
          )}
        </div>
      </div>
    </div>
  );
}
