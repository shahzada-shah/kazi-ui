"use client";

import { PlanBase, type PlanBaseProps } from "./parts/plan-base";

export type PlanMatrixProps = PlanBaseProps;

/** What each plan has, side by side. */
export function PlanMatrix(props: PlanMatrixProps) {
  return <PlanBase {...props} />;
}
