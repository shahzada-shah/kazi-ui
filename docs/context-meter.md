# Context Meter

How full a model's context window is.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/context-meter-dark.png"><img src="../.github/media/context-meter-light.png" alt="Context Meter" width="560"></picture>

- The amount in text
- Says so in words when it is almost full
- A line, or a small ring for a row of buttons

## When to use it

- **Use it when:** A long conversation gets close to its limit.
- **Use something else when:** Something gets done. Use Progress.

## Usage

```tsx
import { ContextMeter } from "kazi-ui";

export function Example() {
  return (
    <ContextMeter used={86400} total={200000} />
  );
}
```

## Examples

### Almost full

You say from when.

```tsx
<ContextMeter used={184000} total={200000} className="max-w-xs" />
```

### A ring

It fits next to a button.

```tsx
<ContextMeter shape="ring" used={52000} total={200000} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `used` | `number` | `0` | How much is used. |
| `total` | `number` | `200_000` | How much there is. |
| `label` | `string` | `"Context"` | What is measured. |
| `shape` | `"line" \| "ring"` | `"line"` | A line, or a small ring to put in a row of buttons. |
| `warnAt` | `number` | `0.8` | From how full it says so, from 0 to 1. |
| `warning` | `string` | `"Almost full"` | What it says then. |
| `format` | `(used: number, total: number) => string` | `(part, all) => `${short.format(part)} of ${short.format(all)}`` | Writes the amount. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
