"use client";

import { GraphBase, type GraphBaseProps } from "./parts/graph-base";

export type WorkflowGraphProps = GraphBaseProps;

/** Steps and what leads to what, as a drawing or as a list. */
export function WorkflowGraph(props: WorkflowGraphProps) {
  return <GraphBase {...props} />;
}
