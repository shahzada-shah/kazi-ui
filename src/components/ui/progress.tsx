"use client";

import { ProgressBase } from "./parts/progress-base";
import type { ProgressBaseProps } from "./parts/progress-props";

export type ProgressProps = ProgressBaseProps;

export function Progress(props: ProgressProps) {
  return <ProgressBase {...props} />;
}
