"use client";

import type { ReactNode } from "react";
import { TreeTableBase, type TreeTableBaseProps } from "./parts/tree-table-base";

export type TreeTableProps<Row extends object = Record<string, ReactNode>> = TreeTableBaseProps<Row>;

export function TreeTable<Row extends object = Record<string, ReactNode>>(props: TreeTableProps<Row>) {
  return <TreeTableBase {...props} />;
}
