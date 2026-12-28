# Priority Picker

Bars that fill up from low to urgent.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/priority-picker-dark.png"><img src="../.github/media/priority-picker-light.png" alt="Priority Picker" width="560"></picture>

- None, low, medium, high and urgent, each with a mark of its own
- Mono, so a list of them stays calm
- Read-only marks for the rows of a list
- Sends its value with a form

## When to use it

- **Use it when:** People sort tasks or tickets by how much they matter.
- **Use something else when:** The choices have no order. Use a Dropdown.

## Usage

```tsx
import { PriorityPicker } from "kazi-ui";

export function Example() {
  return (
    <PriorityPicker defaultValue="high" />
  );
}
```

## Examples

### In a list

Read-only, small and without the word.

```tsx
<ul className="grid gap-2.5">
  <li className="flex items-center gap-3">
    <PriorityPicker readOnly hideWord size="small" value="urgent" /> Boat 3 does
    not start
  </li>
  <li className="flex items-center gap-3">
    <PriorityPicker readOnly hideWord size="small" value="medium" /> New times
    for the summer
  </li>
  <li className="flex items-center gap-3">
    <PriorityPicker readOnly hideWord size="small" value="low" /> Paint the
    north pier
  </li>
</ul>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Priority"` | What it sets, for screen readers. |
| `value` | `"none" \| "low" \| "medium" \| "high" \| "urgent"` |  | The one that is chosen, when you keep it yourself. |
| `defaultValue` | `"none" \| "low" \| "medium" \| "high" \| "urgent"` | `"none"` | The one that is chosen at the start. |
| `onValueChange` | `(value: Priority) => void` |  | Runs with the one someone chose. |
| `readOnly` | `boolean` | `false` | Shows the one that is set, and cannot be changed. For a row in a list. |
| `hideWord` | `boolean` | `false` | Leaves out the word beside it. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `words` | `Partial<Record<Priority, string>>` |  | What the priorities are called. |
| `name` | `string` |  | The name of the value in a form. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: The one before or after
- `Home End`: The first or the last

[Back to the docs](README.md)
