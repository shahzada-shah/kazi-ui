# Hotbar

Things in reach, each on a key of its own.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/hotbar-dark.png"><img src="../.github/media/hotbar-light.png" alt="Hotbar" width="560"></picture>

- A key for each place, shown in its corner
- The keys can work on the whole page, but never while someone types
- How many are left, and none left cannot be picked
- How long until one is ready again
- Empty places keep their room

## When to use it

- **Use it when:** People switch between a few tools all the time, in a game or an editor.
- **Use something else when:** Each press does something once. Use a Toolbar.

## Usage

```tsx
import { Hotbar } from "kazi-ui";
import { CameraIcon, FlagIcon, KeyIcon, MapIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Hotbar
      label="Tools"
      defaultValue="map"
      items={[
        { id: "map", name: "Map", icon: <MapIcon /> },
        { id: "camera", name: "Camera", icon: <CameraIcon />, wait: 0.6 },
        { id: "flare", name: "Flare", icon: <FlagIcon />, count: 3 },
        { id: "key", name: "Key", icon: <KeyIcon />, count: 0 },
        null,
      ]}
    />
  );
}
```

## Examples

### Other keys

Any keys, in any order. Focus the bar and press Q, W or E.

```tsx
<Hotbar
  size="small"
  keys={["Q", "W", "E"]}
  items={[
    { id: "pen", name: "Pen" },
    { id: "line", name: "Line" },
    { id: "text", name: "Text" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly (HotbarItem \| null)[]` | `[null, null, null, null]` | What is on it, from the left. `null` leaves a place empty. |
| `label` | `string` | `"Quick items"` | What it is, for screen readers. |
| `value` | `string` |  | The id of the one in use, when you keep it yourself. |
| `defaultValue` | `string` |  | The one in use at the start. |
| `onValueChange` | `(id: string) => void` |  | Runs with the one someone picks. |
| `keys` | `readonly string[]` | `NUMBERS` | The keys that pick them, in order. |
| `listens` | `boolean` | `false` | The keys work on the whole page, and not only while the bar has the focus. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `1 2 3 4`: Pick the one in that place
- `← →`: To the one before or after

[Back to the docs](README.md)
