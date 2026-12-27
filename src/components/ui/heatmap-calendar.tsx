"use client";

import { HeatBase, type HeatBaseProps, type HeatDay } from "./parts/heat-base";

export type { HeatDay };
export type HeatmapCalendarProps = HeatBaseProps;

export function HeatmapCalendar(props: HeatmapCalendarProps) {
  return <HeatBase {...props} />;
}
