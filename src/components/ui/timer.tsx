"use client";

import { TimerBase, type TimerBaseProps } from "./parts/timer-base";

export type TimerProps = TimerBaseProps;

/** Counts up from zero, until someone stops it. */
export function Timer(props: TimerProps) {
  return <TimerBase {...props} />;
}
