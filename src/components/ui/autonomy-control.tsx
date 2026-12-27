"use client";

import { LeewayBase, type LeewayBaseProps } from "./parts/leeway-base";

export type AutonomyControlProps = LeewayBaseProps;

/** How much an agent may do without asking, in plain words. */
export function AutonomyControl(props: AutonomyControlProps) {
  return <LeewayBase {...props} />;
}
