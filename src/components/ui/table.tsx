"use client";

import type { ReactNode } from "react";
import { TableBase, type TableBaseProps, type TableColumn } from "./parts/table-base";

export type { TableColumn };
export type TableProps<Row extends object = Record<string, ReactNode>> = TableBaseProps<Row>;

export function Table<Row extends object = Record<string, ReactNode>>(props: TableProps<Row>) {
  return <TableBase {...props} />;
}
