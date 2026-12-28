"use client";

import { PhasorBase, type PhasorBaseProps } from "./parts/phasor-base";

export type { Phasor } from "./parts/phasor-base";
export type PhasorDiagramProps = PhasorBaseProps;

export function PhasorDiagram(props: PhasorDiagramProps) {
  return <PhasorBase {...props} />;
}
