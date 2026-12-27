"use client";

import { GanttBase, type GanttBaseProps, type GanttTask } from "./parts/gantt-base";

export type { GanttTask };
export type GanttChartProps = GanttBaseProps;

export function GanttChart(props: GanttChartProps) {
  return <GanttBase {...props} />;
}
