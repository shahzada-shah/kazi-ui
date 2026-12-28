"use client";

import { TrendBase, type TrendBaseProps, type TrendPoint } from "./parts/trend-base";

export type { TrendPoint };
export type TrendLineProps = TrendBaseProps;

export function TrendLine(props: TrendLineProps) {
  return <TrendBase {...props} />;
}
