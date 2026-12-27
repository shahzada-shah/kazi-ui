# Scrub Input

A number field that changes when its label is dragged.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scrub-input-dark.png"><img src="../.github/media/scrub-input-light.png" alt="Scrub Input" width="560"></picture>

- Drag the handle, type, or use the arrow keys
- Stops at the least and the most
- A letter or an icon as the handle
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People try sizes and angles until they look right.
- **Use something else when:** Where it stands between two ends matters. Use Range Slider.

## Usage

```tsx
import { ScrubInput } from "kazi-ui";

export function Example() {
  return (
    <ScrubInput label="Width" handle="W" defaultValue={240} min={0} max={800} />
  );
}
```

## Examples

### Side by side

Short names on the handles.

```tsx
<div className="grid w-full max-w-xs grid-cols-2 gap-3">
  <ScrubInput size="small" aria-label="X" handle="X" defaultValue={16} />
  <ScrubInput size="small" aria-label="Y" handle="Y" defaultValue={48} />
</div>
```

### Small steps

It keeps to tenths.

```tsx
<ScrubInput
  label="Line height"
  defaultValue={1.5}
  min={1}
  max={2}
  step={0.1}
  className="max-w-40"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `value` | `number` |  | The number, when you keep it yourself. |
| `defaultValue` | `number` | `0` | The number at the start. |
| `onValueChange` | `(value: number) => void` |  | Called with every new number. |
| `min` | `number` | `-Infinity` | The least it can be. |
| `max` | `number` | `Infinity` | The most it can be. |
| `step` | `number` | `1` | How much one arrow key, or a few pixels, changes it. |
| `handle` | `ReactNode` |  | What people drag, such as a letter or an icon. |
| `pixels` | `number` | `4` | How far to drag for one step, in pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `↑  ↓`: One step
- `Page Up, Page Down`: Ten steps
- `Enter`: Take what was typed

[Back to the docs](README.md)
