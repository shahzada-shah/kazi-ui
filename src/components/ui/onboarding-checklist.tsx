"use client";

import { StepsCardBase, type StepsCardProps } from "./parts/steps-card-base";

export type OnboardingChecklistProps = StepsCardProps;

/** The first things to do in a new place, and how many are left. */
export function OnboardingChecklist(props: OnboardingChecklistProps) {
  return <StepsCardBase {...props} />;
}
