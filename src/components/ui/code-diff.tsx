"use client";

import { DiffBase, type DiffBaseProps } from "./parts/diff-base";

export type CodeDiffProps = DiffBaseProps;

/** What changed between two texts, line by line. */
export function CodeDiff(props: CodeDiffProps) {
  return <DiffBase {...props} />;
}
