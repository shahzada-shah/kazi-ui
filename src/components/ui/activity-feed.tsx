"use client";

import { ActivityBase, type ActivityBaseProps } from "./parts/activity-base";

export type ActivityFeedProps = ActivityBaseProps;

/** What happened, day by day, with who did it. */
export function ActivityFeed(props: ActivityFeedProps) {
  return <ActivityBase {...props} />;
}
