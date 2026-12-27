"use client";

import { TrialsBase, type TrialsBaseProps } from "./parts/trials-base";

export type EvaluationResultsProps = TrialsBaseProps;

/** How a new version did on the same cases as the one before: what got better, and what got worse. */
export function EvaluationResults(props: EvaluationResultsProps) {
  return <TrialsBase {...props} />;
}
