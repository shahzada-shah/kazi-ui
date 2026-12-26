import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";

/** What every progress bar takes. */
export type ProgressBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** How far it is, up to `max`. Leave it out while nobody knows, and it moves along by itself. */
    value?: number;
    /** What counts as done. Left out, it is 1, so half is 0.5. */
    max?: number;
    /** What is being done. */
    label?: string;
    /** A quieter line under it, such as the file it is at. */
    hint?: ReactNode;
    /** What it says at the end: the percentage, a count such as 3 of 12, or nothing. */
    shows?: "percent" | "count" | "none";
    /** A bar, or a ring with the number in it. */
    variant?: "bar" | "ring";
    /** How thick the bar is, or how large the ring. */
    size?: ButtonSize;
    /** Cuts the bar into this many steps. */
    steps?: number;
    /** What went well or not. The bar takes its color, and a check or a cross comes with it. */
    state?: "running" | "done" | "failed";
    /** How it moves on: it glides, springs a little, or jumps. */
    fillMotion?: "glide" | "spring" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    fillSpeed?: "slow" | "normal" | "fast" | number;
    /** The language of its numbers. */
    locale?: string;
  };
