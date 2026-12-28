"use client";

import { ProcedureBase, type ProcedureBaseProps, type ProcedureNeed, type ProcedureStep } from "./parts/procedure-base";

export type { ProcedureNeed, ProcedureStep };
export type ProcedureProps = ProcedureBaseProps;

export function Procedure(props: ProcedureProps) {
  return <ProcedureBase {...props} />;
}
