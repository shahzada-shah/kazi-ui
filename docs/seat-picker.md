# Seat Picker

A seating plan where people choose their seats.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/seat-picker-dark.png"><img src="../.github/media/seat-picker-light.png" alt="Seat Picker" width="560"></picture>

- Free, picked and taken differ in shape, not only in shade
- Gaps for aisles
- At most as many as you say
- Arrow keys in every direction

## When to use it

- **Use it when:** It matters where somebody sits.
- **Use something else when:** Any seat will do. Ask how many with Input.

## Usage

```tsx
import { SeatPicker } from "kazi-ui";

export function Example() {
  return (
    <SeatPicker
      front="Bow"
      max={3}
      rows={["A", "B", "C", "D"].map((name) => ({
        name,
        seats: [1, 2, null, 3, 4],
      }))}
      taken={["A2", "B3", "B4", "D1"]}
      defaultValue={["C1"]}
    />
  );
}
```

## Examples

### One seat

Another one takes its place.

```tsx
<SeatPicker
  size="small"
  max={1}
  label="Your seat"
  rows={[
    { name: "1", seats: ["L", "R"] },
    { name: "2", seats: ["L", "R"] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `rows` | `readonly SeatRow[]` | `[]` | The rows from the front to the back. A seat is known by its row and its name, such as `A4`. |
| `taken` | `readonly string[]` | `[]` | The seats somebody has already. |
| `value` | `readonly string[]` |  | The picked seats, when you keep them yourself. |
| `defaultValue` | `readonly string[]` | `[]` | The picked seats at the start. |
| `onValueChange` | `(seats: string[]) => void` |  | Called with every seat that is picked. |
| `max` | `number` |  | The most seats someone can pick. |
| `label` | `string` | `"Seats"` | What it is, for screen readers. |
| `front` | `string` |  | What is at the front, such as `Bow` or `Stage`. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `labels` | `Partial<typeof words>` |  | The words it uses, for another language. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Go to the next seat or row
- `Home, End`: Go to the ends of a row
- `Enter, Space`: Picks the seat, or gives it back

[Back to the docs](README.md)
