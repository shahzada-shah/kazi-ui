"use client";

import { LogsBase, type LogsBaseProps } from "./parts/logs-base";

export type LogsExplorerProps = LogsBaseProps;

/** What a program wrote down, to search and to sort out by level. */
export function LogsExplorer(props: LogsExplorerProps) {
  return <LogsBase {...props} />;
}
