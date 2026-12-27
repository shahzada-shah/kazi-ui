"use client";

import { SavesBase, type SavesBaseProps } from "./parts/saves-base";

export type CheckpointsProps = SavesBaseProps;

/** Moments that were kept, to go back to. */
export function Checkpoints(props: CheckpointsProps) {
  return <SavesBase {...props} />;
}
