# Animated Number

A number whose digits roll when it changes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/animated-number-dark.png"><img src="../.github/media/animated-number-light.png" alt="Animated Number" width="560"></picture>

- Only the digits that change move
- Money, percent and units, in any language
- Can start from another number once it comes into view
- A quiet fade for tables and live numbers
- Screen readers hear the number, not the digits
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** A number changes while people look at it.
- **Use something else when:** It changes many times in a second.

## Usage

```tsx
import { AnimatedNumber } from "kazi-ui";

export function Example() {
  return (
    <AnimatedNumber
      from={0}
      value={8120}
      suffix=" passengers"
      className="text-2xl font-medium tracking-tight"
    />
  );
}
```

## Examples

### Money and percent

It writes numbers the way the browser does.

```tsx
<AnimatedNumber
  from={10}
  value={24.5}
  format={{ style: "currency", currency: "EUR" }}
  className="text-xl"
/>
<AnimatedNumber
  from={0}
  value={0.96}
  format={{ style: "percent" }}
  speed="normal"
  className="text-xl"
/>
```

### A quiet change

Only the digits that change fade, for tables and numbers that never rest.

```tsx
<AnimatedNumber change="fade" value={tickets} />
<AnimatedNumber
  change="fade"
  value={taken}
  format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
  suffix="%"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | `0` | The number. When it changes, its digits roll to the new one. |
| `from` | `number` |  | Where it starts from, once it comes into view. Left out, it is just there. |
| `format` | `Intl.NumberFormatOptions` |  | How it is written, such as `{ style: "currency", currency: "EUR" }`. |
| `prefix` | `string` | `""` | What stands before and after it. |
| `suffix` | `string` | `""` | What stands after the number, such as %. |
| `change` | `"roll" \| "fade"` | `"roll"` | How a digit changes: it rolls to the new one, or fades into it, for a table or numbers that never rest. |
| `speed` | `"slow" \| "normal" \| "fast" \| number` | `"slow"` | How fast the digits roll, by name or in milliseconds. |
| `locale` | `string` | `"en-US"` | The language it is written in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
