# JSON Viewer

JSON as a tree that opens and closes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/json-viewer-dark.png"><img src="../.github/media/json-viewer-light.png" alt="JSON Viewer" width="560"></picture>

- Opens and closes with the mouse or the arrow keys
- Says how much is in each level
- Copy the path of a value, or the value
- Says what kind each value is, when you ask
- Data that leads back to itself does not trip it up

## When to use it

- **Use it when:** People look into an answer from an API or a file of settings.
- **Use something else when:** They should change it. Give them a form.

## Usage

```tsx
import { JsonViewer } from "kazi-ui";

export function Example() {
  return (
    <JsonViewer
      depth={2}
      data={{
        pier: "north",
        open: true,
        boats: [
          { name: "Aurora", seats: 120 },
          { name: "Marta", seats: 80 },
        ],
        note: null,
      }}
    />
  );
}
```

## Examples

### With the kinds

For someone who reads it for the first time.

```tsx
<JsonViewer
  showTypes
  depth={1}
  root="trip"
  data={{
    from: "North pier",
    minutes: 25,
    stops: ["Lighthouse"],
    late: false,
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Data"` | What it holds, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large it is. |
| `lines` | `boolean` |  | Thin lines that show what belongs together. |
| `data` | `unknown` |  | What to show: anything that JSON can hold. |
| `depth` | `number` | `1` | How many levels are open at the start. |
| `root` | `string` | `"root"` | What the outermost level is called. |
| `showTypes` | `boolean` | `false` | Says what kind each value is. |
| `hidePath` | `boolean` | `false` | Leaves out the line at the foot, with the path and the buttons to copy. |
| `onPick` | `(path: string, value: unknown) => void` |  | Runs with the path of what was picked, such as `trips[0].name`, and its value. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ul>` does.

## Keyboard

- `↑ ↓`: Go through what shows
- `→ ←`: Open a level, or close it
- `Home, End`: The first or the last
- `Letters`: Go to what starts with them

[Back to the docs](README.md)
