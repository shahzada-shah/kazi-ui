# Resizable Panels

Panels with a divider that can be dragged.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/resizable-panels-dark.png"><img src="../.github/media/resizable-panels-light.png" alt="Resizable Panels" width="560"></picture>

- Drag the line, or move it with the arrow keys
- Beside each other, or under each other
- The least and the most each panel can have
- Two panels or more

## When to use it

- **Use it when:** People need more room for one thing now, and for the other later.
- **Use something else when:** One of them is only for a moment. Use Dialog as a side panel.

## Usage

```tsx
import { ResizablePanels } from "kazi-ui";

export function Example() {
  return (
    <ResizablePanels
      className="h-56"
      panels={[
        {
          id: "stops",
          label: "Stops",
          size: 35,
          min: 20,
          content: <p className="p-4">Stops</p>,
        },
        { id: "map", label: "Map", min: 30, content: <p className="p-4">Map</p> },
      ]}
    />
  );
}
```

## Examples

### Under each other

Three panels, with only the lines between them.

```tsx
<ResizablePanels
  vertical
  variant="plain"
  className="h-72"
  panels={[
    { id: "today", label: "Today", content: <p className="p-3">Today</p> },
    {
      id: "week",
      label: "This week",
      size: 50,
      content: <p className="p-3">This week</p>,
    },
    { id: "later", label: "Later", content: <p className="p-3">Later</p> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `panels` | `readonly Each[]` | `[]` | The panels, two or more. |
| `vertical` | `boolean` | `false` | Puts them under each other. |
| `sizes` | `readonly number[]` |  | How much each has, in percent, when you keep it yourself. |
| `onSizesChange` | `(sizes: readonly number[]) => void` |  | Runs with the sizes while they change. |
| `variant` | `"card" \| "plain"` | `"card"` | A card around them, or only the lines between them. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Move the line by 2 percent
- `Shift + Arrow keys`: Move it by 10 percent
- `Home, End`: Move it as far as it goes

[Back to the docs](README.md)
