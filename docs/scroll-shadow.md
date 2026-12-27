# Scroll Shadow

Fades the edge of a box where there is more to scroll.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scroll-shadow-dark.png"><img src="../.github/media/scroll-shadow-light.png" alt="Scroll Shadow" width="560"></picture>

- A fade in what you scroll, and never a shadow on it
- Fits on any color, because it is a mask
- Down or sideways, also from right to left
- The keyboard can scroll it, and sees all of it then

## When to use it

- **Use it when:** A short list or a row scrolls, and a line would be too much.
- **Use something else when:** People should see how far they are. Use Scroll Area.

## Usage

```tsx
import { List, ScrollShadow } from "kazi-ui";

export function Example() {
  return (
    <ScrollShadow label="Stops" maxHeight="11rem">
      <List
        items={[
          "North pier",
          "Market",
          "Old harbor",
          "Lighthouse",
          "West bay",
          "Ferry house",
          "South pier",
          "Fish hall",
          "Boat yard",
        ]}
      />
    </ScrollShadow>
  );
}
```

## Examples

### Sideways

Without the bar.

```tsx
<ScrollShadow direction="sideways" hideBar label="Days" className="max-w-sm">
  <div className="flex gap-2">
    {[
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ].map((day) => (
      <Badge key={day}>{day}</Badge>
    ))}
  </div>
</ScrollShadow>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `direction` | `"down" \| "sideways"` | `"down"` | Which way it scrolls. |
| `size` | `number` | `32` | How far the fade reaches, in pixels. |
| `maxHeight` | `string` |  | The most it is high, such as `20rem`. Left out, it is as high as its place. |
| `label` | `string` | `"More to scroll"` | What is in it, for screen readers. |
| `hideBar` | `boolean` | `false` | Takes the bar away. The fade is then the only sign that there is more. |
| `children` | `ReactNode` |  | What is inside, as long or as wide as it needs to be. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↑  ↓`: Scroll

[Back to the docs](README.md)
