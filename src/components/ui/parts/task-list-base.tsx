"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { StateMark, type RunLabels, type RunState } from "./state-mark";
import { dress, panel } from "./dress";

export type AgentTask = {
  id: string;
  label: ReactNode;
  /** A few words more. */
  detail?: ReactNode;
  /** Left out, it still waits. */
  state?: RunState;
};

export type TaskListBaseProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** The tasks, in the order they are done. */
    tasks?: readonly AgentTask[];
    /** What stands over them. */
    title?: string;
    /** A panel with a line around it, or only the list. */
    variant?: "card" | "plain";
    /** Says how many are done. */
    countLabel?: (done: number, all: number) => string;
    /** What screen readers hear for the marks. */
    labels?: RunLabels;
  };

const NONE: readonly AgentTask[] = [];

export function TaskListBase({
  tasks = NONE,
  title = "Tasks",
  variant = "card",
  countLabel = (done, all) => `${done} of ${all}`,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  rows,
  ...props
}: TaskListBaseProps & {
  /** Puts the rows together. */
  rows?: (tasks: readonly AgentTask[], row: (task: AgentTask) => ReactNode) => ReactNode;
}) {
  const row = (task: AgentTask) => {
    const state = task.state ?? "waiting";
    return (
      <li key={task.id} aria-current={state === "current" ? "step" : undefined} className="flex min-w-0 gap-2.5 py-1.5">
        <StateMark state={state} labels={labels} className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-pretty",
              state === "current" ? "font-medium" : "text-(--btn-muted)",
              state === "done" && "line-through decoration-(--btn-faint)",
            )}
          >
            {task.label}
          </p>
          {task.detail && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{task.detail}</p>}
        </div>
      </li>
    );
  };
  return (
    <div
      role="group"
      aria-label={title}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-sm",
        variant === "card" && cn(panel, "px-4 py-3"),
      )}
    >
      <div className="flex items-baseline gap-3 pb-1.5">
        <p className="min-w-0 flex-1 truncate font-medium">{title}</p>
        <p role="status" className={cn("shrink-0 text-(--btn-muted)", fact)}>
          {countLabel(tasks.filter(({ state }) => state === "done").length, tasks.length)}
        </p>
      </div>
      {rows?.(tasks, row) ?? <ol>{tasks.map(row)}</ol>}
    </div>
  );
}
