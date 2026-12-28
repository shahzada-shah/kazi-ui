"use client";

import { BreakersBase, type BreakersBaseProps, type PanelCircuit } from "./parts/breakers-base";

export type { PanelCircuit };
export type BreakerPanelProps = BreakersBaseProps;

export function BreakerPanel(props: BreakerPanelProps) {
  return <BreakersBase {...props} />;
}
