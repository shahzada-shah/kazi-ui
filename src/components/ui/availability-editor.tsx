"use client";

import { HoursBase, type HoursBaseProps, type TimeSpan, type WeekHours } from "./parts/hours-base";

export type { TimeSpan, WeekHours };
export type AvailabilityEditorProps = HoursBaseProps;

export function AvailabilityEditor(props: AvailabilityEditorProps) {
  return <HoursBase {...props} />;
}
