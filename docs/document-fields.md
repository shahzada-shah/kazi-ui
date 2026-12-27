# Document Fields

Values read from a scanned document, shown next to the page.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/document-fields-dark.png"><img src="../.github/media/document-fields-light.png" alt="Document Fields" width="560"></picture>

- Each field marks its place on the page
- Press a place to go to its field
- Asks people to look at what was hard to read
- Keeps what they correct

## When to use it

- **Use it when:** A computer reads invoices, tickets or forms, and people check it.
- **Use something else when:** People fill in the form themselves. Use Form.

## Usage

```tsx
"use client";

import { DocumentFields } from "kazi-ui";

export function Example() {
  return (
    <DocumentFields
      title="Invoice 204"
      page={
        <div
          style={{
            position: "relative",
            aspectRatio: "3 / 4",
            fontSize: "3.2cqw",
            lineHeight: 1.6,
          }}
        >
          <strong style={{ position: "absolute", left: "9%", top: "8%" }}>
            North Pier Fuel
          </strong>
          <span style={{ position: "absolute", left: "9%", top: "20%" }}>
            Invoice 204
          </span>
          <span style={{ position: "absolute", left: "9%", top: "26%" }}>
            December 18, 2026
          </span>
          <span style={{ position: "absolute", right: "9%", top: "60%" }}>
            Total $1,840.00
          </span>
        </div>
      }
      fields={[
        {
          id: "from",
          label: "From",
          value: "North Pier Fuel",
          box: { x: 7, y: 7, width: 32, height: 6 },
        },
        {
          id: "date",
          label: "Date",
          value: "December 18, 2026",
          box: { x: 7, y: 25, width: 36, height: 6 },
        },
        {
          id: "total",
          label: "Total",
          value: "$1,840.00",
          confidence: 0.6,
          box: { x: 62, y: 59, width: 31, height: 6 },
        },
      ]}
      onValuesChange={(values) => console.log(values)}
    />
  );
}
```

## Examples

### Inside a Dialog

Without a line around it.

```tsx
<DocumentFields
  variant="plain"
  title="Ticket"
  page={
    <div
      style={{
        aspectRatio: "2 / 1",
        padding: "8cqw",
        fontSize: "6cqw",
        lineHeight: 1,
      }}
    >
      Gate B, 18:20
    </div>
  }
  fields={[
    {
      id: "gate",
      label: "Gate",
      value: "B",
      box: { x: 5, y: 11, width: 25, height: 22 },
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Fields"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `fields` | `readonly DocumentField[]` | `[]` | What was read from it. |
| `page` | `string \| ReactNode` |  | The page: the address of a picture, or anything you draw. Sizes in `cqw` grow with it. |
| `pageLabel` | `string` | `"The page"` | What the page is, for screen readers. |
| `values` | `Readonly<Record<string, string>>` |  | What stands in the fields, by their ids, when you keep it yourself. |
| `onValuesChange` | `(values: Readonly<Record<string, string>>) => void` |  | Runs with all of it after every correction. |
| `sure` | `number` | `0.8` | Below this, a field asks people to look at it. |
| `action` | `ReactNode` |  | Something to do at the foot, such as a Button that keeps it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
