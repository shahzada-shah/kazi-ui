"use client";

import {
  CircuitBase,
  type CircuitBaseProps,
  type CircuitKind,
  type CircuitPart,
  type CircuitPoint,
} from "./parts/circuit-base";

export type { CircuitKind, CircuitPart, CircuitPoint };
export type CircuitDiagramProps = CircuitBaseProps;

export function CircuitDiagram(props: CircuitDiagramProps) {
  return <CircuitBase {...props} />;
}
