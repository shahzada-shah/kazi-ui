"use client";

import { AlarmsBase, type Alarm, type AlarmsBaseProps } from "./parts/alarms-base";
import type { AlarmPriority } from "./parts/limits";

export type { Alarm, AlarmPriority };
export type AlarmListProps = AlarmsBaseProps;

export function AlarmList(props: AlarmListProps) {
  return <AlarmsBase {...props} />;
}
