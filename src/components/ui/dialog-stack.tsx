"use client";

import { StackBase, type DialogStackMoves, type DialogStackView, type StackBaseProps } from "./parts/stack-base";

export type { DialogStackMoves, DialogStackView };
export type DialogStackProps = StackBaseProps;

export function DialogStack(props: DialogStackProps) {
  return <StackBase {...props} />;
}
