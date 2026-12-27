"use client";

import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";
import { dress } from "./parts/dress";
import { Keys } from "./parts/tooltip-parts";

export type KbdProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** The keys, such as `⌘K`, or with spaces between them, such as `Ctrl Shift P`. */
    keys?: string;
    /** How a screen reader says it, such as "Command K". */
    label?: string;
  };

export function Kbd({ keys = "", label, accent, theme, motion, corners, className, style, ...props }: KbdProps) {
  return (
    <span {...props} {...dress({ accent, theme, motion, corners, className, style }, "inline-flex align-middle")}>
      {label && <span className="sr-only">{label}</span>}
      <span aria-hidden={label ? true : undefined} className="contents">
        <Keys keys={keys} />
      </span>
    </span>
  );
}
