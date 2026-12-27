"use client";

import { ScrubBase, type ScrubBaseProps } from "./parts/scrub-base";

export type ScrubInputProps = ScrubBaseProps;

export function ScrubInput(props: ScrubInputProps) {
  return <ScrubBase {...props} />;
}
