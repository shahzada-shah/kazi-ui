# Pivot Table

Groups and sums records by the fields people pick.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pivot-table-dark.png"><img src="../.github/media/pivot-table-light.png" alt="Pivot Table" width="560"></picture>

- Rows, columns, values and filters
- Sum, average, count, smallest and largest
- Subtotals for each group, and a total for all
- Every field moves with a menu, so a keyboard is enough
- The names stay in view while it scrolls

## When to use it

- **Use it when:** People ask new questions of the same numbers.
- **Use something else when:** The question is always the same. Use a Table.

## Usage

```tsx
import { PivotTable } from "kazi-ui";

export function Example() {
  return (
    <PivotTable
      title="Tickets"
      fields={[
        { id: "pier", label: "Pier" },
        { id: "boat", label: "Boat" },
        { id: "month", label: "Month", order: ["May", "June"] },
        { id: "tickets", label: "Tickets", kind: "number" },
        {
          id: "money",
          label: "Money",
          kind: "number",
          format: (value) => `$${Math.round(value).toLocaleString("en-US")}`,
        },
      ]}
      defaultLayout={{
        rows: ["pier", "boat"],
        columns: ["month"],
        values: [{ field: "money", by: "sum" }],
      }}
      data={[
        {
          pier: "North",
          boat: "Aurora",
          month: "May",
          tickets: 420,
          money: 5040,
        },
        {
          pier: "North",
          boat: "Aurora",
          month: "June",
          tickets: 610,
          money: 7320,
        },
        { pier: "North", boat: "Gull", month: "May", tickets: 180, money: 1620 },
        { pier: "West", boat: "Marta", month: "May", tickets: 240, money: 3120 },
        { pier: "West", boat: "Marta", month: "June", tickets: 350, money: 4550 },
        { pier: "West", boat: "Gull", month: "June", tickets: 95, money: 855 },
      ]}
    />
  );
}
```

## Examples

### Only the table

Nobody moves anything.

```tsx
<PivotTable
  hideFields
  title="By pier"
  fields={[
    { id: "pier", label: "Pier" },
    { id: "seats", label: "Seats", kind: "number" },
  ]}
  defaultLayout={{
    rows: ["pier"],
    values: [
      { field: "seats", by: "sum" },
      { field: "pier", by: "count" },
    ],
  }}
  data={[
    { pier: "North", seats: 120 },
    { pier: "North", seats: 80 },
    { pier: "West", seats: 60 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Pivot table"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `data` | `readonly PivotRecord[]` | `[]` | The records to count. |
| `fields` | `readonly PivotField[]` | `[]` | What is in a record. |
| `layout` | `PivotLayout` |  | Which field stands where, when you keep that yourself. |
| `defaultLayout` | `Partial<PivotLayout>` |  | Which field stands where at the start. |
| `onLayoutChange` | `(layout: PivotLayout) => void` |  | Runs with all of it after every change. |
| `hideFields` | `boolean` | `false` | Leaves out the fields, so there is only the table. |
| `maxHeight` | `string` | `"28rem"` | The most the table is high, such as `24rem`. It scrolls after that. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
