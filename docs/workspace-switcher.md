# Workspace Switcher

A menu to switch between teams or projects.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/workspace-switcher-dark.png"><img src="../.github/media/workspace-switcher-light.png" alt="Workspace Switcher" width="560"></picture>

- A picture, a name, a line about it, and what plan it is on
- A field to search in, once there are many
- A row that makes a new one
- Only the picture, for a narrow sidebar
- The arrow keys go through the list while people type

## When to use it

- **Use it when:** People belong to more than one team, company or project.
- **Use something else when:** They choose between a few settings. Use Dropdown.

## Usage

```tsx
"use client";

import { WorkspaceSwitcher } from "kazi-ui";

export function Example() {
  return (
    <WorkspaceSwitcher
      workspaces={[
        { id: "west", name: "West Bay", hint: "24 people", plan: "Team" },
        { id: "north", name: "North Pier", hint: "8 people", plan: "Free" },
        { id: "old", name: "Old Harbor", hint: "3 people", plan: "Free" },
      ]}
      defaultValue="west"
      onValueChange={(harbor) => console.log(harbor)}
      onCreate={() => {}}
    />
  );
}
```

## Examples

### Many of them

It can be searched, and says so when nothing fits.

```tsx
<WorkspaceSwitcher
  searchable
  size="small"
  label="Harbor"
  workspaces={[
    "West Bay",
    "North Pier",
    "Old Harbor",
    "South Lock",
    "East Quay",
  ].map((name) => ({ id: name, name }))}
/>
```

### Only the picture

For a sidebar that is folded in.

```tsx
<WorkspaceSwitcher
  compact
  workspaces={[
    { id: "west", name: "West Bay", plan: "Team" },
    { id: "north", name: "North Pier" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `workspaces` | `readonly Space[]` | `[]` | The ones people can go to. |
| `value` | `string` |  | The one people are in, when you keep it yourself. |
| `defaultValue` | `string` |  | The one people are in at the start. Left out, it is the first. |
| `onValueChange` | `(id: string) => void` |  | Runs when they go to another. |
| `onCreate` | `() => void` |  | Adds a row that makes a new one, and runs when it is pressed. |
| `createLabel` | `string` | `"New workspace"` | What that row says. |
| `searchable` | `boolean` |  | A field to search in. Left out, it is there with more than six. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the button is. |
| `compact` | `boolean` | `false` | Only its picture, for a narrow Sidebar. |
| `label` | `string` | `"Workspace"` | What is chosen, for screen readers. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↓`: Open it
- `↑  ↓`: The one before, or after
- `Enter`: Go there
- `Escape`: Close it

[Back to the docs](README.md)
