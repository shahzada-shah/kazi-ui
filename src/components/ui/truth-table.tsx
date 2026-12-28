"use client";

import { TruthBase, type TruthBaseProps, type TruthOutput } from "./parts/truth-base";

export type { TruthOutput };
export type TruthTableProps = TruthBaseProps;

export function TruthTable(props: TruthTableProps) {
  return <TruthBase {...props} />;
}
