# Before and After

Two images with a handle to compare them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/before-and-after-dark.png"><img src="../.github/media/before-and-after-light.png" alt="Before and After" width="560"></picture>

- Drag the line, tap a place, or use the arrow keys
- A word on each picture
- Any shape, and a line under it

## When to use it

- **Use it when:** The same place looked different before.
- **Use something else when:** The pictures are not of the same thing. Use Gallery.

## Usage

```tsx
import { BeforeAndAfter } from "kazi-ui";

export function Example() {
  return (
    <BeforeAndAfter
      before="/photos/fog.jpg"
      after="/photos/ferry.jpg"
      beforeAlt="The bay in fog"
      afterAlt="The bay in the sun"
    />
  );
}
```

## Examples

### In your own words

Set where the line starts, and what stands on the pictures.

```tsx
<BeforeAndAfter
  ratio="4 / 3"
  defaultValue={70}
  labels={["Day", "Night"]}
  caption="The north pier, twelve hours apart."
  before="/photos/pier.jpg"
  after="/photos/dusk.jpg"
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `before` | `ReactNode` |  | The picture before: its address, or an element of your own. |
| `after` | `ReactNode` |  | The picture after. |
| `beforeAlt` | `string` | `""` | What the pictures show, for people who cannot see them. |
| `afterAlt` | `string` | `""` | What the second picture shows. |
| `labels` | `readonly [before: string, after: string]` | `["Before", "After"]` | The words on the pictures. |
| `hideLabels` | `boolean` | `false` | Leaves out the words in the corners. |
| `value` | `number` |  | How much of the first one shows, from 0 to 100, when you keep it yourself. |
| `defaultValue` | `number` | `50` | Where the line is at the start, from 0 to 100. |
| `onValueChange` | `(value: number) => void` |  | Called with where the line is, as it moves. |
| `ratio` | `string` | `"16 / 9"` | Their shape, such as `16 / 9`. |
| `caption` | `ReactNode` |  | A line under them. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

## Keyboard

- `Arrow keys`: Move the line
- `Home, End`: Show only one of them

[Back to the docs](README.md)
