"use client";

import { shapes } from "./flock-engine";
import { FlockBase, type FlockBaseProps } from "./parts/flock-base";

export type FlockProps = Omit<FlockBaseProps, "accent"> & {
  /** What the points gather into. They flow from one shape to the next when it changes. */
  shape?: "sphere" | "ribbon";
};

/** Thousands of points that gather into a shape and slowly turn. Always on dark, where light shows. */
export function Flock({ shape = "sphere", ...props }: FlockProps) {
  return <FlockBase shape={shapes[shape]} {...props} />;
}
