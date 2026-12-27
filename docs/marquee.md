# Marquee

A row that scrolls sideways and pauses under the pointer.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/marquee-dark.png"><img src="../.github/media/marquee-light.png" alt="Marquee" width="560"></picture>

- Stops while someone points at it or tabs into it
- A button that pauses it
- Slow, and as slow as you like
- Without movement it is a row that scrolls

## When to use it

- **Use it when:** A few names or short words, that nobody has to read.
- **Use something else when:** People need what is in it. Use a list.

## Usage

```tsx
import { Marquee } from "kazi-ui";

export function Example() {
  return (
    <Marquee label="Lines">
      {["Bay line", "Coast line", "River line", "Island line", "Night boats"].map(
        (line) => (
          <span key={line} className="text-lg font-medium whitespace-nowrap">
            {line}
          </span>
        ),
      )}
    </Marquee>
  );
}
```

## Examples

### The other way

Set the speed and the room between things.

```tsx
<Marquee reverse speed={20} gap={12} label="Stops">
  {[
    "North pier",
    "Market square",
    "Lighthouse",
    "Long beach",
    "Old harbor",
  ].map((stop) => (
    <Badge key={stop} variant="outline">
      {stop}
    </Badge>
  ))}
</Marquee>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What passes by. |
| `label` | `string` | `"Passing by"` | What it is, for screen readers. |
| `speed` | `number` | `32` | How far it goes in a second, in pixels. |
| `gap` | `number` | `32` | The room between two things, in pixels. |
| `reverse` | `boolean` | `false` | Goes the other way. |
| `labels` | `{ pause?: string; play?: string }` |  | The words screen readers hear for the button. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
