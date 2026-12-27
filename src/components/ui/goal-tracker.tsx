"use client";

import { GoalsBase, type GoalsBaseProps } from "./parts/goals-base";

export type GoalTrackerProps = GoalsBaseProps;

/** What you want to reach, who looks after it, and how far it has come. */
export function GoalTracker(props: GoalTrackerProps) {
  return <GoalsBase {...props} />;
}
