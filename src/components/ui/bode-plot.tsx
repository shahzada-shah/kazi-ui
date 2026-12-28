"use client";

import { BodeBase, type BodeBaseProps, type BodePoint } from "./parts/bode-base";

export type { BodePoint };
export type BodePlotProps = BodeBaseProps;

export function BodePlot(props: BodePlotProps) {
  return <BodeBase {...props} />;
}
