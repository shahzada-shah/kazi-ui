# Import Wizard

Imports a CSV file, matches its columns and lists the errors.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/import-wizard-dark.png"><img src="../.github/media/import-wizard-light.png" alt="Import Wizard" width="560"></picture>

- Reads commas, semicolons and tabs, and cells in quotes
- People say which column is which
- Shows every row that does not fit, with the reason
- Only what is fine goes to your app, after a last look

## When to use it

- **Use it when:** People have a list somewhere else, such as in a spreadsheet.
- **Use something else when:** They send a file as it is. Use File Input.

## Usage

```tsx
"use client";

import { ImportWizard } from "kazi-ui";

export function Example() {
  return (
    <ImportWizard
      title="Import boats"
      noun={["boat", "boats"]}
      columns={[
        { id: "name", label: "Name", required: true },
        {
          id: "seats",
          label: "Seats",
          required: true,
          check: (value) =>
            Number(value) > 0 ? undefined : "It is not a number.",
        },
        { id: "pier", label: "Pier" },
      ]}
      onImport={(rows) => console.log(rows)}
    />
  );
}
```

## Examples

### Inside a Dialog

Without a line around it.

```tsx
<ImportWizard
  variant="plain"
  title="Import people"
  noun={["person", "people"]}
  columns={[
    {
      id: "email",
      label: "Email",
      required: true,
      check: (value) =>
        value.includes("@") ? undefined : "It is not an email address.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Import a file"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `columns` | `readonly Column[]` | `[]` | What your app wants to know of each row. |
| `onImport` | `(rows: readonly ImportRow[]) => void \| Promise<unknown>` |  | Runs with the rows that are fine. With a promise it waits, and says so when that fails. |
| `noun` | `readonly [string, string]` | `["row", "rows"]` | What one row is, and what several are. |
| `done` | `ReactNode` |  | What it says once all is in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
