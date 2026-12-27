"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Checkbox } from "../checkbox";
import { Popover } from "../popover";
import { Button } from "../button";
import { fact, lineInside } from "./button-parts";
import { MenuButton } from "./menu-button";
import type { MenuItem } from "./menu-parts";
import { pivot, pivotText, type PivotHow, type PivotLayout, type PivotRecord, type PivotRow } from "./pivot";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { ChevronDownIcon, FilterIcon } from "./signs";

export type PivotField = {
  id: string;
  label: string;
  /** Something to add up, or something to sort by. */
  kind?: "number" | "text";
  /** The order of what is in it, such as the months. Left out, it goes by the alphabet. */
  order?: readonly string[];
  /** Writes a number, such as a price. */
  format?: (value: number) => string;
};
export type PivotZone = "rows" | "columns" | "values" | "filters" | "none";
export type PivotBaseProps = SettingCardProps & {
  /** The records to count. */
  data?: readonly PivotRecord[];
  /** What is in a record. */
  fields?: readonly PivotField[];
  /** Which field stands where, when you keep that yourself. */
  layout?: PivotLayout;
  /** Which field stands where at the start. */
  defaultLayout?: Partial<PivotLayout>;
  /** Runs with all of it after every change. */
  onLayoutChange?: (layout: PivotLayout) => void;
  /** Leaves out the fields, so there is only the table. */
  hideFields?: boolean;
  /** The most the table is high, such as `24rem`. It scrolls after that. */
  maxHeight?: string;
};
export type PivotTools = {
  zoneOf: (id: string) => PivotZone;
  move: (id: string, zone: PivotZone, before?: string) => void;
};

const NOTHING: readonly never[] = [];
const EMPTY: PivotLayout = { rows: [], columns: [], values: [], filters: {} };
const zones: [PivotZone, string][] = [
  ["rows", "Rows"],
  ["columns", "Columns"],
  ["values", "Values"],
  ["filters", "Filters"],
  ["none", "Not used"],
];
const ways: [PivotHow, string][] = [
  ["sum", "Sum"],
  ["average", "Average"],
  ["count", "Count"],
  ["min", "Smallest"],
  ["max", "Largest"],
];
const wayName = (by: PivotHow) => ways.find(([how]) => how === by)![1];
const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** Takes a field away from where it is, and puts it somewhere else, before another one or at the end. */
export function place(layout: PivotLayout, field: PivotField, zone: PivotZone, before?: string): PivotLayout {
  const put = (list: readonly string[], here: boolean) => {
    const rest = list.filter((id) => id !== field.id);
    if (!here) return rest;
    const at = before === undefined ? -1 : rest.indexOf(before);
    return at < 0 ? [...rest, field.id] : [...rest.slice(0, at), field.id, ...rest.slice(at)];
  };
  const old = layout.values.find((value) => value.field === field.id);
  const order = put(
    layout.values.map((value) => value.field),
    zone === "values",
  );
  const filters = Object.fromEntries(
    put(Object.keys(layout.filters), zone === "filters").map((id) => [id, layout.filters[id] ?? []]),
  );
  return {
    rows: put(layout.rows, zone === "rows"),
    columns: put(layout.columns, zone === "columns"),
    values: order.map((id) =>
      id === field.id
        ? (old ?? { field: id, by: field.kind === "number" ? "sum" : "count" })
        : layout.values.find((value) => value.field === id)!,
    ),
    filters,
  };
}

export function PivotBase({
  title = "Pivot table",
  data = NOTHING,
  fields = NOTHING,
  layout,
  defaultLayout,
  onLayoutChange,
  hideFields = false,
  maxHeight = "28rem",
  chip,
  zoneProps,
  shown,
  lead,
  ...props
}: PivotBaseProps & {
  /** Adds to a field, so it can be picked up. */
  chip?: (field: PivotField, tools: PivotTools) => React.HTMLAttributes<HTMLElement>;
  /** Adds to a place for fields. */
  zoneProps?: (zone: PivotZone, tools: PivotTools) => React.HTMLAttributes<HTMLElement>;
  /** Whether a row is there. */
  shown?: (row: PivotRow) => boolean;
  /** Stands before the name of a group. */
  lead?: (row: PivotRow) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks: Look = { accent, theme, motion, corners };
  const [now, setNow] = useKept<PivotLayout>(layout, { ...EMPTY, ...defaultLayout }, onLayoutChange);
  const [said, setSaid] = useState("");
  const result = useMemo(
    () => pivot(data, now, (id) => fields.find((field) => field.id === id)?.order),
    [data, now, fields],
  );
  const fieldOf = (id: string) => fields.find((field) => field.id === id) ?? { id, label: id };
  const zoneOf = (id: string): PivotZone =>
    now.rows.includes(id)
      ? "rows"
      : now.columns.includes(id)
        ? "columns"
        : now.values.some((value) => value.field === id)
          ? "values"
          : id in now.filters
            ? "filters"
            : "none";
  const inZone = (zone: PivotZone) =>
    zone === "rows"
      ? now.rows
      : zone === "columns"
        ? now.columns
        : zone === "values"
          ? now.values.map((value) => value.field)
          : zone === "filters"
            ? Object.keys(now.filters)
            : fields.map(({ id }) => id).filter((id) => zoneOf(id) === "none");
  const move = (id: string, zone: PivotZone, before?: string) => {
    if (before === id) return;
    setNow(place(now, fieldOf(id), zone, before));
    setSaid(`${fieldOf(id).label}: ${zones.find(([one]) => one === zone)![1].toLowerCase()}`);
  };
  const tools = { zoneOf, move };
  const menu = (field: PivotField, zone: PivotZone): (MenuItem | "line")[] => {
    const list = inZone(zone);
    const at = list.indexOf(field.id);
    const by = now.values.find((value) => value.field === field.id)?.by;
    return [
      ...zones
        .filter(([one]) => one !== zone)
        .map(([one, label]) => ({
          label: one === "none" ? "Take it out" : `Move to ${label.toLowerCase()}`,
          onSelect: () => move(field.id, one),
        })),
      ...(zone !== "none" && list.length > 1
        ? [
            "line" as const,
            { label: "Earlier", disabled: at === 0, onSelect: () => move(field.id, zone, list[at - 1]) },
            { label: "Later", disabled: at === list.length - 1, onSelect: () => move(field.id, zone, list[at + 2]) },
          ]
        : []),
      ...(zone === "values"
        ? [
            "line" as const,
            ...ways
              .filter(([how]) => how !== by && (field.kind === "number" || how === "count"))
              .map(([how, label]) => ({
                label: `Show the ${label.toLowerCase()}`,
                onSelect: () =>
                  setNow({
                    ...now,
                    values: now.values.map((value) => (value.field === field.id ? { ...value, by: how } : value)),
                  }),
              })),
          ]
        : []),
    ].filter((item, index, all) => item !== "line" || index < all.length - 1);
  };
  const write = (value: number | null, index: number) => {
    const { field, by } = now.values[index % now.values.length];
    return value === null ? (
      <span className="text-(--btn-muted)">–</span>
    ) : by === "count" ? (
      plain.format(value)
    ) : (
      (fieldOf(field).format?.(value) ?? plain.format(value))
    );
  };
  const nameOf = (index: number) => {
    const { field, by } = now.values[index % now.values.length];
    return by === "count"
      ? fieldOf(field).kind === "number"
        ? `Count of ${fieldOf(field).label.toLowerCase()}`
        : "Count"
      : by === "sum"
        ? fieldOf(field).label
        : `${wayName(by)} ${fieldOf(field).label.toLowerCase()}`;
  };
  const many = now.values.length;
  const filled = many > 0 && (now.rows.length > 0 || now.columns.length > 0);
  // One line of names more, when each column holds several values.
  const deep = now.columns.length + (many > 1 || now.columns.length === 0 ? 1 : 0);
  const lines = shown ? result.lines.filter(shown) : result.lines;
  const rowNames = now.rows.map((id) => fieldOf(id).label).join(", ");
  const edge = "bg-(--btn-panel) sticky start-0 z-1";
  return (
    <SettingCard {...props} title={title} name="Pivot table" said={said}>
      {!hideFields && (
        <div className={cn(settingRow, "grid gap-x-6 gap-y-3 bg-(--btn-well) sm:grid-cols-2")}>
          {zones.map(([zone, label]) => (
            <div
              key={zone}
              role="group"
              aria-label={label}
              {...zoneProps?.(zone, tools)}
              className={cn(
                "grid min-w-0 content-start gap-1.5",
                zone === "none" && "sm:col-span-2",
                zoneProps?.(zone, tools).className,
              )}
            >
              <span aria-hidden className="text-[0.75rem] text-(--btn-muted)">
                {label}
              </span>
              <div className="flex min-h-8 flex-wrap items-center gap-1.5">
                {inZone(zone).map((id) => {
                  const field = fieldOf(id);
                  const by = now.values.find((value) => value.field === id)?.by;
                  const kept = now.filters[id] ?? NOTHING;
                  const choices =
                    zone === "filters"
                      ? [...new Set(data.map((record) => pivotText(record[id])))].sort((a, b) =>
                          a.localeCompare(b, "en", { numeric: true }),
                        )
                      : NOTHING;
                  return (
                    <span
                      key={id}
                      {...chip?.(field, tools)}
                      className={cn(
                        "inline-flex h-8 max-w-full items-center rounded-[min(0.5rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) ps-2.5 text-[0.8125rem]",
                        chip?.(field, tools).className,
                      )}
                    >
                      <span className="truncate">
                        {field.label}
                        {zone === "values" && by && (
                          <span className="text-(--btn-muted)">, {wayName(by).toLowerCase()}</span>
                        )}
                      </span>
                      {zone === "filters" && (
                        <Popover
                          {...looks}
                          label={`What is left in of ${field.label}`}
                          align="start"
                          className="max-h-72 w-52 overflow-y-auto p-3 [scrollbar-width:thin]"
                          content={
                            <div className="grid gap-2.5">
                              {choices.map((choice) => (
                                <Checkbox
                                  key={choice}
                                  {...looks}
                                  size="small"
                                  label={choice}
                                  checked={kept.length === 0 || kept.includes(choice)}
                                  onCheckedChange={(on) => {
                                    const next = choices.filter((one) =>
                                      one === choice ? on : kept.length === 0 || kept.includes(one),
                                    );
                                    if (next.length)
                                      setNow({
                                        ...now,
                                        filters: { ...now.filters, [id]: next.length === choices.length ? [] : next },
                                      });
                                  }}
                                />
                              ))}
                            </div>
                          }
                        >
                          <Button
                            {...looks}
                            size="small"
                            variant="quiet"
                            className="ms-1 h-7! px-1.5!"
                            icon={<FilterIcon size={14} />}
                            aria-label={`${field.label}: ${kept.length ? `${kept.length} of ${choices.length}` : "all"}`}
                          >
                            {kept.length ? `${kept.length} of ${choices.length}` : "All"}
                          </Button>
                        </Popover>
                      )}
                      <MenuButton
                        looks={looks}
                        className="[--btn:1.75rem]"
                        label={`Move ${field.label}`}
                        icon={<ChevronDownIcon size={14} />}
                        items={menu(field, zone)}
                      />
                    </span>
                  );
                })}
                {inZone(zone).length === 0 && (
                  <span className="text-[0.8125rem] text-(--btn-muted)">
                    {zone === "none" ? "All of them are in use" : "Nothing yet"}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {filled && result.count > 0 ? (
        <div
          role="region"
          aria-label={typeof title === "string" ? `${title}, the numbers` : "The numbers"}
          tabIndex={0}
          className={cn(
            "overflow-auto border-t border-(--btn-line) [contain:inline-size] [scrollbar-width:thin]",
            lineInside,
          )}
          style={{ maxHeight }}
        >
          <table className="w-full border-separate border-spacing-0 text-[0.8125rem]">
            <thead className="sticky top-0 z-2 bg-(--btn-panel)">
              {Array.from({ length: deep }, (_, level) => (
                <tr key={level} className="text-(--btn-muted)">
                  {level === 0 && (
                    <th
                      scope="col"
                      rowSpan={deep}
                      className={cn(
                        edge,
                        "border-b border-(--btn-line) px-2 py-2 sm:px-3 ps-(--in)! text-start align-bottom font-normal",
                      )}
                    >
                      {rowNames || <span className="sr-only">Everything</span>}
                    </th>
                  )}
                  {level < now.columns.length ? (
                    <>
                      {result.heads[level].map((head, index) => (
                        <th
                          key={index}
                          scope="colgroup"
                          colSpan={head.span * many}
                          className={cn(
                            "px-2 py-2 sm:px-3 text-end font-normal whitespace-nowrap",
                            level === deep - 1 && "border-b border-(--btn-line)",
                          )}
                        >
                          {head.label}
                        </th>
                      ))}
                      {level === 0 && (
                        <th
                          scope="colgroup"
                          colSpan={many}
                          rowSpan={now.columns.length}
                          className={cn(
                            "px-2 py-2 sm:px-3 pe-(--in) text-end align-bottom font-medium whitespace-nowrap text-(--btn-text)",
                            now.columns.length === deep && "border-b border-(--btn-line)",
                          )}
                        >
                          Total
                        </th>
                      )}
                    </>
                  ) : (
                    result.total.map((_, index) => (
                      <th
                        key={index}
                        scope="col"
                        className="border-b border-(--btn-line) px-2 py-2 sm:px-3 text-end font-normal whitespace-nowrap last:pe-(--in)!"
                      >
                        {nameOf(index)}
                      </th>
                    ))
                  )}
                </tr>
              ))}
            </thead>
            <tbody>
              {lines.map((row) => (
                <tr key={row.path.join("\n")} className={cn(row.group && "font-medium")}>
                  <th
                    scope="row"
                    className={cn(
                      edge,
                      "min-w-32 border-b border-(--btn-line) px-2 py-2 sm:px-3 text-start",
                      row.group ? "font-medium" : "font-normal",
                    )}
                    style={{ paddingInlineStart: `calc(var(--in) + ${row.depth * 1.25}rem)` }}
                  >
                    <span className="flex items-center gap-1">
                      {lead?.(row)}
                      {row.label}
                    </span>
                  </th>
                  {row.cells.map((value, index) => (
                    <td
                      key={index}
                      className={cn(
                        "border-b border-(--btn-line) px-2 py-2 sm:px-3 text-end whitespace-nowrap last:pe-(--in)!",
                        fact,
                        row.group && "font-medium",
                      )}
                    >
                      {write(value, index)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot className="sticky bottom-0 z-2">
              <tr className="font-medium">
                <th
                  scope="row"
                  className={cn(
                    edge,
                    "border-t border-(--btn-line) px-2 py-2.5 sm:px-3 ps-(--in)! text-start font-medium",
                  )}
                >
                  Total
                </th>
                {result.total.map((value, index) => (
                  <td
                    key={index}
                    className={cn(
                      "border-t border-(--btn-line) bg-(--btn-panel) px-2 py-2.5 sm:px-3 text-end whitespace-nowrap last:pe-(--in)!",
                      fact,
                      "font-medium",
                    )}
                  >
                    {write(value, index)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <Nothing>
          {result.count === 0 && data.length ? "Nothing is left in" : "Move a field to the rows, and one to the values"}
        </Nothing>
      )}
    </SettingCard>
  );
}
