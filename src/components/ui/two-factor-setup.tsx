"use client";

import { SecondStepBase, type SecondStepBaseProps } from "./parts/second-step-base";

export type TwoFactorSetupProps = SecondStepBaseProps;

/** Turns on a second step to sign in: scan, write the code, and keep the backup codes. */
export function TwoFactorSetup(props: TwoFactorSetupProps) {
  return <SecondStepBase {...props} />;
}
