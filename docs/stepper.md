# Stepper

The steps of a process and the one people are on.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/stepper-dark.png"><img src="../.github/media/stepper-light.png" alt="Stepper" width="560"></picture>

- Done, here and still to come, each with a sign of its own
- Beside each other or under each other
- The line fills and a check draws itself when a step is done
- Tells a screen reader which one is now

## When to use it

- **Use it when:** A task has three to six parts in a fixed order, such as a booking.
- **Use something else when:** The order does not matter. Use Tabs. If it is about how far something is, use Progress.

## Usage

```tsx
import { Stepper } from "kazi-ui";

export function Example() {
  return (
    <Stepper label="Booking" steps={["Trip", "Seats", "Pay"]} value={1} />
  );
}
```

## Examples

### Under each other

For a narrow place, or long names.

```tsx
<Stepper
  vertical
  steps={["Order placed", "Packed", "On its way", "At your door"]}
  value={2}
/>
```

### All of it

Set the value to how many there are.

```tsx
<Stepper size="small" steps={["Trip", "Seats", "Pay"]} value={3} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `readonly string[]` | `[]` | What each step is called, in order. |
| `value` | `number` | `0` | The step people are at, from 0. Those before it are done. As many as there are means all of them. |
| `vertical` | `boolean` | `false` | Steps under each other. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` | `"Steps"` | What it is about, for screen readers. |
| `doneLabel` | `string` | `"done"` | What a screen reader says after a step that is done. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ol>` does.

[Back to the docs](README.md)
