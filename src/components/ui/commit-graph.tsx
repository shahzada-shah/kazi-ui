"use client";

import { CommitsBase, type Commit, type CommitsBaseProps } from "./parts/commits-base";

export type { Commit };
export type CommitGraphProps = CommitsBaseProps;

export function CommitGraph(props: CommitGraphProps) {
  return <CommitsBase {...props} />;
}
