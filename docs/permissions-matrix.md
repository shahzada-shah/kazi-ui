# Permissions Matrix

Roles and permissions as a grid of checkboxes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/permissions-matrix-dark.png"><img src="../.github/media/permissions-matrix-light.png" alt="Permissions Matrix" width="560"></picture>

- Roles beside each other, what they may do under each other
- Says what changes in plain sentences, and saves only then
- A role that may do everything stays as it is
- The names stay in view while the table scrolls

## When to use it

- **Use it when:** People decide what a group of others may do.
- **Use something else when:** You give one person access to one thing. Use Share Access.

## Usage

```tsx
"use client";

import { PermissionsMatrix } from "kazi-ui";

export function Example() {
  return (
    <PermissionsMatrix
      roles={[
        { id: "owner", label: "Owner", locked: true },
        { id: "crew", label: "Crew" },
        { id: "guest", label: "Guest" },
      ]}
      permissions={[
        { id: "see", group: "Boats", label: "See the timetable" },
        {
          id: "move",
          group: "Boats",
          label: "Move a boat",
          hint: "Everyone with a ticket is told.",
        },
        { id: "sell", group: "Tickets", label: "Sell tickets" },
        { id: "refund", group: "Tickets", label: "Give money back" },
      ]}
      value={{ crew: ["see", "move", "sell"], guest: ["see"] }}
      onSave={(value) => console.log(value)}
    />
  );
}
```

## Examples

### Only to look at

For people who cannot change it.

```tsx
<PermissionsMatrix
  readOnly
  title="What roles may do"
  roles={[
    { id: "crew", label: "Crew" },
    { id: "guest", label: "Guest" },
  ]}
  permissions={[
    { id: "see", label: "See the timetable" },
    { id: "sell", label: "Sell tickets" },
  ]}
  value={{ crew: ["see", "sell"], guest: ["see"] }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Permissions"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `roles` | `readonly MatrixRole[]` | `[]` | Who: a column each. |
| `permissions` | `readonly MatrixPermission[]` | `[]` | What they may do: a row each. |
| `value` | `Readonly<Record<string, readonly string[]>>` | `{}` | What is saved now. |
| `onSave` | `(value: RoleGrants) => void \| Promise<unknown>` |  | Runs when someone saves. With a promise it waits, and keeps the changes when that fails. |
| `readOnly` | `boolean` | `false` | Only to look at. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
