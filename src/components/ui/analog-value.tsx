"use client";

import { AnalogBase, type AnalogBaseProps } from "./parts/analog-base";
import type { Limits, LimitState } from "./parts/limits";

export type { Limits, LimitState };
export type AnalogValueProps = AnalogBaseProps;

export function AnalogValue(props: AnalogValueProps) {
  return <AnalogBase {...props} />;
}
