"use client";

import { TrimBase, type TrimBaseProps, type TrimRange } from "./parts/trim-base";

export type { TrimRange };
export type AudioTrimmerProps = TrimBaseProps;

export function AudioTrimmer(props: AudioTrimmerProps) {
  return <TrimBase {...props} />;
}
