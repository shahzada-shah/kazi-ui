"use client";

import { TaskListBase, type AgentTask, type TaskListBaseProps } from "./parts/task-list-base";

export type { AgentTask };
export type AgentTaskListProps = TaskListBaseProps;

export function AgentTaskList(props: AgentTaskListProps) {
  return <TaskListBase {...props} />;
}
