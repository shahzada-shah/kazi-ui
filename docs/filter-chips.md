# Filter Chips

A row of filters that can be turned on and off.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/filter-chips-dark.png"><img src="../.github/media/filter-chips-light.png" alt="Filter Chips" width="560"></picture>

- Pick several, or one that can be let go again
- A check on the picked ones, besides the color
- Icons and counts
- Tab goes to them once, the arrow keys go through them
- A button that lets go of all of them

## When to use it

- **Use it when:** A list or a map gets shorter with each one that is pressed.
- **Use something else when:** There are two to four that share a line, and one is always on. Use Toggle Button Group.

## Usage

```tsx
import { FilterChips } from "kazi-ui";

export function Example() {
  return (
    <FilterChips
      label="Lines"
      clearLabel="Clear"
      defaultValue={["Bay"]}
      items={["Bay", "Coast", "River", "Night boats", "With bikes"]}
    />
  );
}
```

## Examples

### One at a time

With icons, and firm when it is on.

```tsx
<FilterChips
  mode="single"
  fill="solid"
  defaultValue="Boats"
  items={[
    { label: "Boats", icon: <NavigationIcon /> },
    { label: "Trains", icon: <TrainIcon /> },
    { label: "Bikes", icon: <BikeIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `clearLabel` | `string` |  | Adds a button that lets go of all of them. It says this. |
| `label` | `string` | `"Filters"` | What is being chosen, for screen readers. |
| `items` | `readonly (string \| ToggleItem)[]` |  | The choices: plain words, or items with an icon. |
| `mode` | `"single" \| "multiple"` |  | Pick one, or pick several. |
| `value` | `ToggleValue<Mode>` |  | What is picked, by value. A list in multiple mode. |
| `defaultValue` | `ToggleValue<Mode>` |  | What is picked at the start, when you do not keep the value yourself. |
| `onValueChange` | `(value: ToggleValue<Mode>) => void` |  | Runs on every change. |
| `max` | `number` |  | The most that can be picked in multiple mode. |
| `variant` | `"soft" \| "outline" \| "quiet"` | `"outline"` | The surface they share. |
| `fill` | `"soft" \| "solid"` | `"soft"` | How a picked one stands out. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large they are. |
| `name` | `string` |  | The name of the value in a form. In multiple mode it is sent once for each. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
