"use client";

import {
  LadderBase,
  type LadderBaseProps,
  type LadderCoil,
  type LadderContact,
  type LadderPart,
  type LadderRung,
} from "./parts/ladder-base";

export type { LadderCoil, LadderContact, LadderPart, LadderRung };
export type LadderDiagramProps = LadderBaseProps;

export function LadderDiagram(props: LadderDiagramProps) {
  return <LadderBase {...props} />;
}
