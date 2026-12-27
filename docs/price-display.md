# Price Display

A price with its currency, period and discount.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/price-display-dark.png"><img src="../.github/media/price-display-light.png" alt="Price Display" width="560"></picture>

- Any currency, written the way people of a country write it
- How often it is paid, or for what
- The price before, struck through, and what people save
- Small digits raised, on the line, or gone when they are zero
- Screen readers hear one sentence

## When to use it

- **Use it when:** A price stands on its own, as on a plan or a product.
- **Use something else when:** It is a number that changes while people look. Use Animated Number.

## Usage

```tsx
import { PriceDisplay } from "kazi-ui";

export function Example() {
  return (
    <PriceDisplay
      size="large"
      value={24}
      compareAt={30}
      per="month"
      note="Billed each year"
    />
  );
}
```

## Examples

### Raised digits, and other currencies

Each follows its own rules.

```tsx
<PriceDisplay value={9.5} cents="raised" />
<PriceDisplay
  value={1250}
  compareAt={1400}
  saving="amount"
  currency="EUR"
  locale="de-DE"
/>
<PriceDisplay value={3200} currency="JPY" locale="ja-JP" per="seat" />
```

### In a row

Small, with a word before it.

```tsx
<PriceDisplay size="small" lead="From" value={12} per="seat" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | `0` | The price. |
| `compareAt` | `number` |  | What it was before. It is struck through. |
| `saving` | `"percent" \| "amount" \| "none"` | `"percent"` | What people save, on a badge: as a share, as an amount, or not at all. |
| `per` | `string` |  | How often it is paid, or for what: `month`, `year`, `seat`. |
| `lead` | `ReactNode` |  | Small words before it, such as `From`. |
| `note` | `ReactNode` |  | Small words under it, such as `Billed each year`. |
| `cents` | `"raised" \| "line" \| "auto"` | `"auto"` | Raises the small digits, leaves them on the line, or drops them when they are zero. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `currency` | `string` | `"USD"` | The currency, such as `USD`. |
| `locale` | `string` | `"en-US"` | The language it is written in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
