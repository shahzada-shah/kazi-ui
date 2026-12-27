"use client";

import { KanbanBase, type KanbanBaseProps, type KanbanCard, type KanbanColumn } from "./parts/kanban-base";

export type { KanbanCard, KanbanColumn };
export type KanbanBoardProps = KanbanBaseProps;

export function KanbanBoard(props: KanbanBoardProps) {
  return <KanbanBase {...props} />;
}
