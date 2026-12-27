"use client";

import { MountBase, type MountProps } from "./parts/mount-base";

export type FadeProps = MountProps;
export type SlideProps = MountProps & {
  /** The side it comes from, and goes back to. */
  from?: "top" | "bottom" | "start" | "end";
};
export type ZoomProps = MountProps;

const sides = {
  top: { away: "-translate-y-3", comes: "starting:-translate-y-3" },
  bottom: { away: "translate-y-3", comes: "starting:translate-y-3" },
  start: { away: "-translate-x-3 rtl:translate-x-3", comes: "starting:-translate-x-3 rtl:starting:translate-x-3" },
  end: { away: "translate-x-3 rtl:-translate-x-3", comes: "starting:translate-x-3 rtl:starting:-translate-x-3" },
};

/** Comes and goes without moving. */
export function Fade(props: FadeProps) {
  return <MountBase {...props} />;
}

/** Comes in from one side, over a short way. */
export function Slide({ from = "bottom", ...props }: SlideProps) {
  return <MountBase {...props} {...sides[from]} />;
}

/** Grows into its place, from almost its full size. */
export function Zoom(props: ZoomProps) {
  return <MountBase {...props} away="scale-95" comes="starting:scale-95" />;
}
