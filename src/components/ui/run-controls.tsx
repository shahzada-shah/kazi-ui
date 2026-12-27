"use client";

import { RunBase, type RunBaseProps } from "./parts/run-base";

export type RunControlsProps = RunBaseProps;

/** How a run of an agent stands, with ways to hold it and to stop it. */
export function RunControls(props: RunControlsProps) {
  return <RunBase {...props} />;
}
