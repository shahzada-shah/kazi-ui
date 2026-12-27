"use client";

import type { SchedulerEvent } from "./parts/agenda";
import { SchedulerBase, type SchedulerBaseProps } from "./parts/scheduler-base";

export type { SchedulerEvent };
export type SchedulerProps = SchedulerBaseProps;

export function Scheduler(props: SchedulerProps) {
  return <SchedulerBase {...props} />;
}
