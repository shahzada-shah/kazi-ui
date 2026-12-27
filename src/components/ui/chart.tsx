"use client";

import { ChartBase, type ChartBaseProps } from "./parts/chart-base";

export type { ChartSeries } from "./parts/chart-base";
export type ChartProps = ChartBaseProps;

export function Chart(props: ChartProps) {
  return <ChartBase {...props} />;
}
