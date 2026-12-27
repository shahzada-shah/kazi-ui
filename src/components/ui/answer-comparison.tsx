"use client";

import { VersusBase, type VersusBaseProps } from "./parts/versus-base";

export type AnswerComparisonProps = VersusBaseProps;

/** Two answers to one question, side by side. People say which is better, and see then who wrote them. */
export function AnswerComparison(props: AnswerComparisonProps) {
  return <VersusBase {...props} />;
}
