"use client";

import type { Key, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Table, type TableColumn, type TableProps } from "../table";
import { lineInside, useStill } from "./button-parts";
import { ChevronRightIcon } from "./signs";

export type TreeTableBaseProps<Row extends object = Record<string, ReactNode>> = Omit<
  TableProps<Row>,
  "rows" | "rowKey"
> & {
  /** The rows. The ones that belong to a row are in its `rows`. */
  rows?: readonly Row[];
  /** The rows in a row, when they are not in `rows`. */
  getRows?: (row: Row) => readonly Row[] | undefined;
  /** What tells one row from another. Left out, it is the first column. */
  rowKey?: (row: Row) => Key;
  /** The rows that are open, by their keys, when you keep them yourself. */
  expanded?: readonly Key[];
  /** The rows that are open at the start. */
  defaultExpanded?: readonly Key[];
  /** Called with every row that is open. */
  onExpandedChange?: (keys: readonly Key[]) => void;
};

export type TreeRow<Row> = { row: Row; key: Key; depth: number; parent?: string; inside: readonly Row[] };
const NONE: readonly Key[] = [];

export function TreeTableBase<Row extends object = Record<string, ReactNode>>({
  columns = [],
  rows = [],
  getRows = (row) => (row as { rows?: readonly Row[] }).rows,
  rowKey,
  expanded,
  defaultExpanded = NONE,
  onExpandedChange,
  rowProps,
  arrange = (list) => list,
  lead,
  ...props
}: TreeTableBaseProps<Row> & {
  /** Puts the rows of one level in order. */
  arrange?: (rows: readonly Row[]) => readonly Row[];
  /** Shown before the name of a row. */
  lead?: (row: TreeRow<Row>) => ReactNode;
}) {
  const [open, setOpen] = useKept(expanded, defaultExpanded, onExpandedChange);
  const still = useStill(props.motion);
  const main = Math.max(
    0,
    columns.findIndex(({ names }) => names),
  );
  const field = columns[main]?.key;
  const read = (row: Row) => (row as Record<string, unknown>)[field];
  const keyOf: (row: Row) => Key = rowKey ?? ((row) => String(read(row)));
  const shown: TreeRow<Row>[] = [];
  const add = (list: readonly Row[], depth: number, parent?: string) => {
    for (const row of arrange(list)) {
      const key = keyOf(row);
      const inside = getRows(row) ?? [];
      shown.push({ row, key, depth, parent, inside });
      if (inside.length && open.includes(key))
        add(inside, depth + 1, typeof read(row) === "string" ? String(read(row)) : String(key));
    }
  };
  add(rows, 0);
  const toggle = (key: Key, to: boolean) =>
    to !== open.includes(key) && setOpen(to ? [...open, key] : open.filter((each) => each !== key));

  const nested: TableColumn<Row>[] = columns.map((column, at) =>
    at !== main
      ? column
      : {
          ...column,
          render(row, index) {
            const line = shown[index];
            const isOpen = open.includes(line.key);
            const said = typeof read(row) === "string" ? String(read(row)) : String(line.key);
            return (
              <span
                className="flex min-w-0 items-center gap-1.5"
                style={{ paddingInlineStart: `${line.depth * 1.25}rem` }}
              >
                {line.inside.length ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Rows in ${said}`}
                    onClick={() => toggle(line.key, !isOpen)}
                    onKeyDown={(event) => {
                      if (!/^Arrow(Left|Right)$/.test(event.key)) return;
                      event.preventDefault();
                      toggle(
                        line.key,
                        (event.key === "ArrowRight") !== (getComputedStyle(event.currentTarget).direction === "rtl"),
                      );
                    }}
                    className={cn(
                      "-my-1 -ms-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-[min(0.375rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft-hover) hover:text-(--btn-text)",
                      lineInside,
                    )}
                  >
                    <ChevronRightIcon
                      className={cn(
                        "size-3.5 rtl:-scale-x-100",
                        !still && "transition-[rotate] duration-200",
                        isOpen && "rotate-90 rtl:-rotate-90",
                      )}
                    />
                  </button>
                ) : (
                  <span aria-hidden className="-ms-1 w-6 shrink-0" />
                )}
                {lead?.(line)}
                <span className="min-w-0">
                  {column.render ? column.render(row, index) : (read(row) as ReactNode)}
                  {line.parent && <span className="sr-only">, in {line.parent}</span>}
                </span>
              </span>
            );
          },
        },
  );
  return (
    <Table
      {...props}
      columns={nested}
      rows={shown.map(({ row }) => row)}
      rowKey={(_, index) => shown[index].key}
      rowProps={rowProps}
    />
  );
}
