export type PivotRecord = Readonly<Record<string, string | number | null | undefined>>;
export type PivotHow = "sum" | "count" | "average" | "min" | "max";
export type PivotValue = { field: string; by: PivotHow };
/** Which field stands where. */
export type PivotLayout = {
  rows: readonly string[];
  columns: readonly string[];
  values: readonly PivotValue[];
  /** What is left in, for each field. A field with nothing in its list leaves everything in. */
  filters: Readonly<Record<string, readonly string[]>>;
};
/** A row of the table: a group with rows under it, or the last level. */
export type PivotRow = {
  path: readonly string[];
  label: string;
  depth: number;
  group: boolean;
  cells: readonly (number | null)[];
};
export type PivotHead = { label: string; span: number };

export const pivotText = (value: PivotRecord[string]) =>
  value === null || value === undefined || value === "" ? "–" : String(value);
const inOrder = new Intl.Collator("en", { numeric: true, sensitivity: "base" }).compare;

function add(records: readonly PivotRecord[], { field, by }: PivotValue): number | null {
  if (by === "count") return records.length || null;
  const numbers = records.flatMap((record) => {
    const value = record[field];
    const number = typeof value === "number" ? value : value ? Number(value) : NaN;
    return Number.isFinite(number) ? [number] : [];
  });
  if (numbers.length === 0) return null;
  const sum = numbers.reduce((total, number) => total + number, 0);
  if (by === "sum") return sum;
  if (by === "average") return sum / numbers.length;
  return numbers.reduce((best, number) => (by === "min" ? Math.min(best, number) : Math.max(best, number)));
}

/** Puts records into rows and columns, and works out each cell. An average is one of all the records, never of averages. */
export function pivot(
  all: readonly PivotRecord[],
  { rows, columns, values, filters }: PivotLayout,
  orderOf: (field: string) => readonly string[] | undefined = () => undefined,
) {
  const records = all.filter((record) =>
    Object.entries(filters).every(([field, kept]) => kept.length === 0 || kept.includes(pivotText(record[field]))),
  );
  const split = (list: readonly PivotRecord[], field: string) => {
    const groups = new Map<string, PivotRecord[]>();
    for (const record of list) {
      const key = pivotText(record[field]);
      const group = groups.get(key);
      if (group) group.push(record);
      else groups.set(key, [record]);
    }
    const order = orderOf(field);
    const at = (label: string) => (order?.indexOf(label) ?? -1) + 1 || Infinity;
    return [...groups].sort(([a], [b]) => (at(a) === at(b) ? inOrder(a, b) : at(a) - at(b)));
  };
  // The columns there are anywhere, so every row has the same.
  const leaves: string[][] = [];
  const heads: PivotHead[][] = columns.map(() => []);
  const walkColumns = (list: readonly PivotRecord[], path: string[]): number => {
    if (path.length === columns.length) {
      leaves.push(path);
      return 1;
    }
    return split(list, columns[path.length]).reduce((total, [label, inside]) => {
      const head = { label, span: 0 };
      heads[path.length].push(head);
      head.span = walkColumns(inside, [...path, label]);
      return total + head.span;
    }, 0);
  };
  if (columns.length) walkColumns(records, []);
  const cells = (list: readonly PivotRecord[]) => [
    ...leaves.flatMap((path) => {
      const inside = list.filter((record) => path.every((label, index) => pivotText(record[columns[index]]) === label));
      return values.map((value) => add(inside, value));
    }),
    ...values.map((value) => add(list, value)),
  ];
  const lines: PivotRow[] = [];
  const walkRows = (list: readonly PivotRecord[], path: string[]) => {
    for (const [label, inside] of split(list, rows[path.length])) {
      const here = [...path, label];
      const group = here.length < rows.length;
      lines.push({ path: here, label, depth: path.length, group, cells: cells(inside) });
      if (group) walkRows(inside, here);
    }
  };
  if (rows.length) walkRows(records, []);
  return { lines, heads, leaves, total: cells(records), count: records.length };
}
