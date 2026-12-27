"use client";

import { FlagsBase, type FeatureFlag, type FlagsBaseProps } from "./parts/flags-base";

export type { FeatureFlag };
export type FeatureFlagsProps = FlagsBaseProps;

export function FeatureFlags(props: FeatureFlagsProps) {
  return <FlagsBase {...props} />;
}
