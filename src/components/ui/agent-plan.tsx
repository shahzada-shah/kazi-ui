"use client";

import { StepsBase, type PlanStep, type StepsBaseProps } from "./parts/plan-steps-base";

export type { PlanStep };
export type AgentPlanProps = StepsBaseProps;

export function AgentPlan(props: AgentPlanProps) {
  return <StepsBase {...props} />;
}
