# Tree Table

A table whose rows open to show more rows.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tree-table-dark.png"><img src="../.github/media/tree-table-light.png" alt="Tree Table" width="560"></picture>

- Rows open to show what is in them
- Any number of levels
- Everything Table has, such as cells of your own

## When to use it

- **Use it when:** Rows have parts, and each part has the same columns.
- **Use something else when:** There are only names. Use Tree View.

## Usage

```tsx
import { TreeTable } from "kazi-ui";

export function Example() {
  return (
    <TreeTable
      caption="Passengers by line"
      defaultExpanded={["Bay line"]}
      columns={[
        { key: "name", name: "Line" },
        { key: "boats", name: "Boats", align: "end" },
        { key: "people", name: "Passengers", align: "end" },
      ]}
      rows={[
        {
          name: "Bay line",
          boats: 24,
          people: "8,120",
          rows: [
            { name: "Morning", boats: 10, people: "4,310" },
            { name: "Evening", boats: 14, people: "3,810" },
          ],
        },
        {
          name: "Coast line",
          boats: 12,
          people: "3,045",
          rows: [{ name: "Summer only", boats: 12, people: "3,045" }],
        },
        { name: "River line", boats: 8, people: "1,240" },
      ]}
    />
  );
}
```

## Examples

### Without a card

The same sizes and looks as Table.

```tsx
<TreeTable
  variant="line"
  size="small"
  columns={[
    { key: "name", name: "Costs" },
    { key: "sum", name: "June", align: "end" },
  ]}
  rows={[
    {
      name: "Fuel",
      sum: "$8,400",
      rows: [
        { name: "Diesel", sum: "$6,100" },
        { name: "Power", sum: "$2,300" },
      ],
    },
    { name: "Crew", sum: "$21,000" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | `readonly TableColumn<Row>[]` | `[]` | What stands over each column, and where its values are. The first one names the row. |
| `rowProps` | `(row: Row, index: number) => ComponentProps<"tr">` |  | Attributes for a row, such as `onClick`. |
| `caption` | `ReactNode` |  | What the table shows. It names it for screen readers. |
| `hideCaption` | `boolean` | `false` | Keeps the caption for screen readers only. |
| `empty` | `ReactNode` | `"Nothing here yet"` | Says so when there are no rows. |
| `variant` | `"card" \| "line"` | `"card"` | A line around it, or only lines between the rows. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How much room each row has. |
| `hover` | `boolean` | `true` | Marks the row under the pointer. |
| `rows` | `readonly Row[]` | `[]` | The rows. The ones that belong to a row are in its `rows`. |
| `getRows` | `(row: Row) => readonly Row[] \| undefined` |  | The rows in a row, when they are not in `rows`. |
| `rowKey` | `(row: Row) => Key` |  | What tells one row from another. Left out, it is the first column. |
| `expanded` | `readonly Key[]` |  | The rows that are open, by their keys, when you keep them yourself. |
| `defaultExpanded` | `readonly Key[]` |  | The rows that are open at the start. |
| `onExpandedChange` | `(keys: readonly Key[]) => void` |  | Called with every row that is open. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Opens or closes a row
- `Left, Right`: Closes or opens it

[Back to the docs](README.md)
