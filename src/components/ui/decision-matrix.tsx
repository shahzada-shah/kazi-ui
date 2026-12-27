"use client";

import { DecisionBase, type DecisionBaseProps } from "./parts/decision-base";

export type DecisionMatrixProps = DecisionBaseProps;

/** Options, what each got, and a way to decide. */
export function DecisionMatrix(props: DecisionMatrixProps) {
  return <DecisionBase {...props} />;
}
