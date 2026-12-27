import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { buttonColors, edged } from "./button-parts";
import type { Tone } from "./button-props";

type Dressed = Look & { className?: string; style?: CSSProperties };

/** What goes on the outer element of a part that is not a button: its look, its colors and its classes. Yours win. */
export function dress(
  { accent, theme, motion, corners, className, style }: Dressed,
  ...classes: Parameters<typeof cn>
) {
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });
  return {
    ...attributes,
    className: cn("text-(--btn-text)", ...classes, className),
    style: { ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style },
  };
}

/** A panel with a border that catches the light. */
export const panel = cn(edged, "rounded-[min(1rem,var(--btn-corner))] [--fill:var(--btn-panel)]");

/** The colors of the four kinds of news. */
export const toneText: Record<Tone, string> = {
  info: "text-(--btn-tone)",
  success: "text-(--btn-green)",
  warning: "text-(--btn-amber)",
  danger: "text-(--btn-red)",
};
