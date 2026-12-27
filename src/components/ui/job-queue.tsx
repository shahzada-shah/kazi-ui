"use client";

import { JobsBase, type JobsBaseProps, type JobState, type QueuedJob } from "./parts/jobs-base";

export type { JobState, QueuedJob };
export type JobQueueProps = JobsBaseProps;

export function JobQueue(props: JobQueueProps) {
  return <JobsBase {...props} />;
}
