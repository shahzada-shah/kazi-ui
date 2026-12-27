# Property Inspector

A side panel for the settings of a selected object.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/property-inspector-dark.png"><img src="../.github/media/property-inspector-light.png" alt="Property Inspector" width="560"></picture>

- Numbers, sliders, switches, choices and text
- Groups that fold, and say how much changed in them
- Each one can be put back alone, or all at once
- A number can be dragged, typed, or changed with the arrow keys
- You get only what is not at its default

## When to use it

- **Use it when:** People change one thing and look at it at the same time.
- **Use something else when:** They fill it in once and send it. Use Form.

## Usage

```tsx
"use client";

import { PropertyInspector } from "kazi-ui";

export function Example() {
  return (
    <PropertyInspector
      title="Ferry"
      groups={[
        {
          label: "Shape",
          items: [
            { id: "width", label: "Width", kind: "number", default: 240, min: 0 },
            {
              id: "round",
              label: "Corners",
              kind: "slider",
              default: 12,
              max: 32,
            },
            {
              id: "see",
              label: "See through",
              kind: "slider",
              default: 0,
              max: 100,
              format: (value) => `${value}%`,
            },
          ],
        },
        {
          label: "Name",
          items: [
            { id: "name", label: "Name", kind: "text", default: "Aurora" },
            {
              id: "side",
              label: "Side",
              kind: "choice",
              default: "Left",
              options: ["Left", "Middle", "Right"],
            },
            { id: "shown", label: "Show it", kind: "switch", default: true },
          ],
        },
      ]}
      defaultValue={{ round: 20 }}
      onValueChange={(values) => console.log(values)}
    />
  );
}
```

## Examples

### Folded in

A closed group still says what changed.

```tsx
<PropertyInspector
  title="Route"
  defaultValue={{ every: 20 }}
  groups={[
    {
      label: "Times",
      folded: true,
      items: [
        {
          id: "every",
          label: "Every",
          hint: "In minutes",
          kind: "number",
          default: 30,
        },
      ],
    },
    {
      label: "On board",
      items: [{ id: "cars", label: "Cars", kind: "switch", default: true }],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `groups` | `readonly PropertyGroup[]` | `[]` | What can be set, in groups that fold. |
| `value` | `Readonly<Record<string, PropertyValue>>` |  | What is set, when you keep it yourself. What is not in it has its default. |
| `defaultValue` | `Readonly<Record<string, PropertyValue>>` | `{}` | What is set at the start. |
| `onValueChange` | `(value: PropertyValues, id: string) => void` |  | Runs on every change, with everything that is not at its default, and the name of what changed. |
| `title` | `string` | `"Properties"` | What it is about. |
| `labels` | `Partial<typeof words>` |  | The words on the buttons that put things back. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the next one
- `↑  ↓`: Change a number
- `Shift + ↑ ↓`: By larger steps
- `Enter`: Fold a group, or open it

[Back to the docs](README.md)
