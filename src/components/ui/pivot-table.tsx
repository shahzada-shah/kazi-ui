"use client";

import { PivotBase, type PivotBaseProps } from "./parts/pivot-base";

export type PivotTableProps = PivotBaseProps;

/** Adds up records by what they have in common. People choose what stands in the rows and in the columns. */
export function PivotTable(props: PivotTableProps) {
  return <PivotBase {...props} />;
}
