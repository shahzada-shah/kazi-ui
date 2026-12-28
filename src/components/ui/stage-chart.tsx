"use client";

import { StagesBase, type StageSpan, type StagesBaseProps } from "./parts/stages-base";

export type { StageSpan };
export type StageChartProps = StagesBaseProps;

export function StageChart(props: StageChartProps) {
  return <StagesBase {...props} />;
}
