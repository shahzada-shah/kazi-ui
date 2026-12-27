"use client";

import type { ComponentProps, Key, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";
import { line } from "./button-parts";
import { dress, panel } from "./dress";

export type TableColumn<Row> = {
  /** Where its value is in a row. */
  key: string;
  /** What stands over it. */
  name?: ReactNode;
  /** Numbers line up at the end, all as wide as each other. */
  align?: "start" | "center" | "end";
  /** Draws a cell of your own, such as a Badge. */
  render?: (row: Row, index: number) => ReactNode;
  /** Its width, such as `30%`. */
  width?: string;
  /** Names the row for screen readers, in place of the first column. */
  names?: boolean;
  /** Attributes for the cell at its top. */
  head?: ComponentProps<"th">;
};

export type TableBaseProps<Row extends object = Record<string, ReactNode>> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What stands over each column, and where its values are. The first one names the row. */
    columns?: readonly TableColumn<Row>[];
    /** The rows, from top to bottom. */
    rows?: readonly Row[];
    /** What tells one row from another, so it keeps its place when they move. */
    rowKey?: (row: Row, index: number) => Key;
    /** Attributes for a row, such as `onClick`. */
    rowProps?: (row: Row, index: number) => ComponentProps<"tr">;
    /** What the table shows. It names it for screen readers. */
    caption?: ReactNode;
    /** Keeps the caption for screen readers only. */
    hideCaption?: boolean;
    /** Says so when there are no rows. */
    empty?: ReactNode;
    /** A line around it, or only lines between the rows. */
    variant?: "card" | "line";
    /** How much room each row has. */
    size?: ButtonSize;
    /** Marks the row under the pointer. */
    hover?: boolean;
  };

const rooms = {
  small: "text-[0.8125rem] [--x:0.75rem] [--y:0.4375rem]",
  medium: "text-sm [--x:1rem] [--y:0.6875rem]",
  large: "text-[0.9375rem] [--x:1.125rem] [--y:0.9375rem]",
};
const aligned = { start: "text-start", center: "text-center", end: "text-end" };

export function TableBase<Row extends object>({
  columns = [],
  rows = [],
  rowKey,
  rowProps,
  caption,
  hideCaption = false,
  empty = "Nothing here yet",
  variant = "card",
  size = "medium",
  hover = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  body,
  cells,
  ...props
}: TableBaseProps<Row> & {
  /** Attributes for every cell of a column, its top too. */
  cells?: (key: string) => ComponentProps<"td"> | undefined;
  /** Puts more between the rows, or draws only some of them. */
  body?: (draw: (row: Row, index: number) => ReactNode) => ReactNode;
}) {
  const main = Math.max(
    0,
    columns.findIndex(({ names }) => names),
  );
  const draw = (row: Row, index: number) => {
    const { className: rowClass, ...rest } = rowProps?.(row, index) ?? {};
    return (
      <tr
        key={rowKey?.(row, index) ?? index}
        {...rest}
        className={cn(
          "not-last:border-b not-last:border-(--btn-line)",
          hover && "transition-colors duration-150 hover:bg-(--btn-soft)",
          rowClass,
        )}
      >
        {columns.map(({ key, align = "start", render }, column) => {
          const Cell = column === main ? "th" : "td";
          return (
            <Cell
              key={key}
              scope={column === main ? "row" : undefined}
              {...cells?.(key)}
              className={cn(
                "px-(--x) py-(--y) leading-normal",
                column === main ? "font-medium" : "font-normal",
                aligned[align],
                align === "end" && "font-mono text-[0.9em] tracking-tight tabular-nums",
                cells?.(key)?.className,
              )}
            >
              {render ? render(row, index) : ((row as Record<string, ReactNode>)[key] ?? "")}
            </Cell>
          );
        })}
      </tr>
    );
  };
  return (
    // It scrolls sideways by itself, and the keyboard can do that too.
    <div
      role="region"
      tabIndex={0}
      aria-label={typeof caption === "string" ? caption : "Table"}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative w-full min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:thin]",
        rooms[size],
        variant === "card" && panel,
        line,
      )}
    >
      <table className="w-full border-collapse text-start">
        {caption && (
          <caption className={cn("px-(--x) pt-3 pb-2 text-start text-(--btn-muted)", hideCaption && "sr-only")}>
            {caption}
          </caption>
        )}
        <thead>
          <tr>
            {columns.map(({ key, name, align = "start", width, head }) => (
              <th
                key={key}
                scope="col"
                {...(cells?.(key) as ComponentProps<"th">)}
                {...head}
                className={cn(
                  "border-b border-(--btn-line) px-(--x) py-(--y) text-[0.925em] font-medium whitespace-nowrap text-(--btn-muted)",
                  aligned[align],
                  head?.className,
                  cells?.(key)?.className,
                )}
                style={{ width, ...head?.style, ...cells?.(key)?.style }}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body && rows.length ? body(draw) : rows.map(draw)}
          {!rows.length && (
            <tr>
              <td colSpan={Math.max(1, columns.length)} className="px-(--x) py-10 text-center text-(--btn-muted)">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
