"use client";

import { TimedBase, type TimedBaseProps } from "./parts/timed-base";

export type ScheduledRunsProps = TimedBaseProps;

/** What runs by itself, when, and when next. */
export function ScheduledRuns(props: ScheduledRunsProps) {
  return <TimedBase {...props} />;
}
