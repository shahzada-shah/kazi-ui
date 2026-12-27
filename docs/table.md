# Table

Rows and columns with aligned numbers and any content in a cell.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/table-dark.png"><img src="../.github/media/table-light.png" alt="Table" width="560"></picture>

- A real table, so a screen reader knows which column it is in
- Numbers in a mono face, in line at the end
- Cells of your own, such as a Badge
- Scrolls sideways by itself on a small screen
- Says so when there is nothing in it

## When to use it

- **Use it when:** Things have several facts each, and people compare them.
- **Use something else when:** Each row has one or two facts. List Group is easier on a phone.

## Usage

```tsx
import { Table } from "kazi-ui";

export function Example() {
  return (
    <Table
      caption="Ferries today"
      columns={[
        { key: "line", name: "Line" },
        { key: "leaves", name: "Leaves" },
        { key: "seats", name: "Seats", align: "end" },
      ]}
      rows={[
        { line: "North pier", leaves: "09:20", seats: 42 },
        { line: "Old town", leaves: "09:40", seats: 8 },
        { line: "Island", leaves: "10:00", seats: 116 },
      ]}
    />
  );
}
```

## Examples

### Cells of your own

Draw what a value means, not only the value.

```tsx
<Table
  variant="line"
  size="small"
  caption="Deployments"
  hideCaption
  columns={[
    { key: "name", name: "Version" },
    {
      key: "state",
      name: "State",
      render: (row) => (
        <Badge
          size="small"
          dot
          tone={row.state === "Live" ? "success" : "neutral"}
        >
          {row.state}
        </Badge>
      ),
    },
    { key: "took", name: "Took", align: "end" },
  ]}
  rows={[
    { name: "4.2.0", state: "Live", took: "48 s" },
    { name: "4.1.9", state: "Old", took: "51 s" },
  ]}
/>
```

### Nothing in it

Say what would be here.

```tsx
<Table
  caption="Invoices"
  columns={[
    { key: "number", name: "Number" },
    { key: "sum", name: "Sum", align: "end" },
  ]}
  empty="Your first invoice comes on March 1"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `columns` | `readonly TableColumn<Row>[]` | `[]` | What stands over each column, and where its values are. The first one names the row. |
| `rows` | `readonly Row[]` | `[]` | The rows, from top to bottom. |
| `rowKey` | `(row: Row, index: number) => Key` |  | What tells one row from another, so it keeps its place when they move. |
| `rowProps` | `(row: Row, index: number) => ComponentProps<"tr">` |  | Attributes for a row, such as `onClick`. |
| `caption` | `ReactNode` |  | What the table shows. It names it for screen readers. |
| `hideCaption` | `boolean` | `false` | Keeps the caption for screen readers only. |
| `empty` | `ReactNode` | `"Nothing here yet"` | Says so when there are no rows. |
| `variant` | `"card" \| "line"` | `"card"` | A line around it, or only lines between the rows. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How much room each row has. |
| `hover` | `boolean` | `true` | Marks the row under the pointer. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Scroll it sideways when it is wider than the screen

[Back to the docs](README.md)
