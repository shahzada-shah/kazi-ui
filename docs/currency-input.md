# Currency Input

A field for money that formats while people type.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/currency-input-dark.png"><img src="../.github/media/currency-input-light.png" alt="Currency Input" width="560"></picture>

- Marks for thousands come in as you type, and the cursor stays put
- Written the way each country writes it
- Your app gets a plain number, or null
- The sign or the three letters
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People type a price, a budget or a donation.
- **Use something else when:** It is any other number. Use Input with type number.

## Usage

```tsx
"use client";

import { CurrencyInput } from "kazi-ui";

export function Example() {
  return (
    <CurrencyInput
      label="Budget"
      defaultValue={12500}
      onValueChange={(amount) => console.log(amount)}
    />
  );
}
```

## Examples

### Another country

The sign, the mark and the point all move.

```tsx
<CurrencyInput
  label="Preis"
  currency="EUR"
  locale="de-DE"
  defaultValue={1249.5}
  className="max-w-xs"
/>
```

### Three letters

Yen has no smaller part.

```tsx
<CurrencyInput
  label="Ticket"
  currency="JPY"
  show="code"
  defaultValue={4800}
  step={100}
  className="max-w-xs"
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
| `value` | `number \| null` |  | The amount as a plain number, when you keep it yourself. Nothing is `null`. |
| `defaultValue` | `number \| null` | `null` | The amount at the start. |
| `onValueChange` | `(value: number \| null) => void` |  | Called with a plain number, or with `null` once it is empty. |
| `currency` | `string` | `"USD"` | Which money it is, by its three letters, such as `EUR`. |
| `locale` | `string` | `"en-US"` | Whose way of writing it follows, such as `de-DE`. |
| `show` | `"symbol" \| "code"` | `"symbol"` | Shows the sign, or the three letters. |
| `negative` | `boolean` | `false` | Also takes amounts below zero. |
| `step` | `number` | `1` | How much the up and down arrow keys change it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `↑  ↓`: One step up or down

[Back to the docs](README.md)
