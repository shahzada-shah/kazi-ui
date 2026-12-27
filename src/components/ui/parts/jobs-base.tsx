"use client";

import { useRef, useState, type ReactNode } from "react";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ProgressBase } from "./progress-base";
import { fact, useStill } from "./button-parts";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { ClockIcon, CloseIcon, RefreshIcon } from "./signs";
import { StateMark, type RunState } from "./state-mark";

export type JobState = "queued" | "running" | "completed" | "failed";
export type QueuedJob = {
  id: string;
  /** What is made, such as the name of a file. */
  name: string;
  /** A quieter line under it. */
  detail?: ReactNode;
  state: JobState;
  /** How far it is, from 0 to 1. Left out while it runs, the bar moves along by itself. */
  progress?: number;
  /** Why it failed. */
  error?: ReactNode;
  /** At the end of a row that is done, such as a Link to the file. */
  end?: ReactNode;
};
export type JobsBaseProps = SettingCardProps & {
  /** The jobs. What runs stands first, then what waits, then what is over. */
  jobs?: readonly QueuedJob[];
  /** Takes one out of the queue, or stops it. */
  onCancel?: (id: string) => void;
  /** Starts one again that failed. */
  onRetry?: (id: string) => void;
  /** What it says without jobs. */
  empty?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  queued: "Waiting",
  running: "Running",
  completed: "Done",
  failed: "Failed",
  cancel: "Cancel",
  retry: "Try again",
};
const marks: Record<JobState, RunState> = {
  queued: "waiting",
  running: "current",
  completed: "done",
  failed: "failed",
};
const order: Record<JobState, number> = { running: 0, queued: 1, failed: 2, completed: 2 };
const NONE: readonly QueuedJob[] = [];

export type JobsParts = {
  /** Before the other buttons of one that waits. It gets its place in the queue, and how many wait. */
  tools?: (job: QueuedJob, place: number, waiting: readonly QueuedJob[]) => ReactNode;
  /** Beside the title. */
  end?: (jobs: readonly QueuedJob[]) => ReactNode;
};

export function JobsBase({
  jobs = NONE,
  onCancel,
  onRetry,
  empty = "Nothing to do right now",
  labels,
  title = "Jobs",
  accent,
  theme,
  motion,
  corners,
  parts,
  ...props
}: JobsBaseProps & { parts?: JobsParts }) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const list = useRef<HTMLUListElement>(null);
  const [said, setSaid] = useState("");
  useReflow(list, !still, { ghosts: true });
  const sorted = [...jobs].sort((a, b) => order[a.state] - order[b.state]);
  const waiting = sorted.filter(({ state }) => state === "queued");
  const count = (state: JobState) => jobs.filter((job) => job.state === state).length;
  const sum = (["running", "queued", "failed", "completed"] as const)
    .filter((state) => count(state) > 0)
    .map((state) => `${count(state)} ${say[state].toLowerCase()}`)
    .join(", ");
  return (
    <SettingCard
      {...looks}
      description={jobs.length > 0 ? <span role="status">{sum}</span> : undefined}
      {...props}
      title={title}
      name="Jobs"
      said={said}
      end={parts?.end?.(jobs)}
    >
      {jobs.length === 0 ? (
        <Nothing>{empty}</Nothing>
      ) : (
        <ul ref={list} role="list" className="relative m-0 list-none p-0">
          {sorted.map((job) => (
            <li
              key={job.id}
              data-flow={job.id}
              className={cn(settingRow, "flex items-start gap-3 bg-(--btn-panel) py-2.5")}
            >
              <span className="mt-1.5">
                {job.state === "queued" ? (
                  <>
                    <ClockIcon aria-hidden className="size-4 text-(--btn-muted)" />
                    <span className="sr-only">{say.queued}</span>
                  </>
                ) : (
                  <StateMark
                    state={marks[job.state]}
                    labels={{ current: say.running, done: say.completed, failed: say.failed }}
                  />
                )}
              </span>
              <div className="min-w-0 flex-1 py-1">
                <p className="flex items-baseline gap-3">
                  <span className="min-w-0 flex-1 truncate font-medium">{job.name}</span>
                  {job.state === "running" && job.progress !== undefined && (
                    <span aria-hidden className={cn("text-(--btn-muted)", fact)}>
                      {Math.round(job.progress * 100)}%
                    </span>
                  )}
                </p>
                {job.state === "failed" && job.error ? (
                  <p className="text-[0.8125rem] text-pretty text-(--btn-red)">{job.error}</p>
                ) : (
                  job.detail && <p className="truncate text-[0.8125rem] text-(--btn-muted)">{job.detail}</p>
                )}
                {job.state === "running" && (
                  <ProgressBase
                    {...looks}
                    aria-label={job.name}
                    value={job.progress}
                    shows="none"
                    size="small"
                    className="mt-2"
                  />
                )}
              </div>
              <div className="flex shrink-0 items-center">
                {job.state === "queued" && parts?.tools?.(job, waiting.indexOf(job), waiting)}
                {job.state === "failed" && onRetry && (
                  <Button
                    {...looks}
                    size="small"
                    variant="soft"
                    icon={<RefreshIcon />}
                    aria-label={`${say.retry}: ${job.name}`}
                    onClick={() => {
                      onRetry(job.id);
                      setSaid(`${job.name} starts again`);
                    }}
                  >
                    {say.retry}
                  </Button>
                )}
                {(job.state === "queued" || job.state === "running") && onCancel && (
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    icon={<CloseIcon className="text-(--btn-muted)" />}
                    aria-label={`${say.cancel} ${job.name}`}
                    onClick={() => {
                      onCancel(job.id);
                      setSaid(`${job.name} is canceled`);
                    }}
                  />
                )}
                {job.state === "completed" && job.end}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SettingCard>
  );
}
