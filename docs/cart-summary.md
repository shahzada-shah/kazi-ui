# Cart Summary

The items in a cart with quantities and a total.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/cart-summary-dark.png"><img src="../.github/media/cart-summary-light.png" alt="Cart Summary" width="560"></picture>

- Plus and minus for how many, up to the most there are
- A row leaves smoothly, and screen readers hear it
- It works out the subtotal and the total
- Rows for shipping and tax, with an amount or with words
- Room for a Promo Code Input and a button
- Or only to read, for a receipt

## When to use it

- **Use it when:** People look over what they are buying.
- **Use something else when:** It is a bill for a company. Use Invoice Card.

## Usage

```tsx
"use client";

import { Button, CartSummary, PromoCodeInput } from "kazi-ui";

export function Example() {
  return (
    <CartSummary
      defaultItems={[
        {
          id: "coat",
          name: "Rain coat",
          detail: "Medium, gray",
          price: 89,
          quantity: 1,
          max: 4,
        },
        {
          id: "rope",
          name: "Dock line",
          detail: "12 mm, 10 m",
          price: 18.5,
          quantity: 2,
        },
      ]}
      rows={[
        { label: "Shipping", value: 0 },
        { label: "Tax", value: 10.08 },
      ]}
      promo={<PromoCodeInput size="small" onApply={() => "10% off"} />}
      action={<Button>Check out</Button>}
    />
  );
}
```

## Examples

### Only to read

The same list, after it was paid.

```tsx
<CartSummary
  readOnly
  title="Your order"
  items={[
    {
      id: "coat",
      name: "Rain coat",
      detail: "Medium, gray",
      price: 89,
      quantity: 1,
    },
  ]}
  rows={[{ label: "Shipping", value: "At checkout" }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly CartItem[]` |  | What is in it, when you keep it yourself. |
| `defaultItems` | `readonly CartItem[]` | `[]` | What is in it at the start. |
| `onItemsChange` | `(items: readonly CartItem[]) => void` |  | Runs with all of it when a number changes, or something is taken out. |
| `rows` | `readonly CartRow[]` | `[]` | What comes on top of the subtotal, such as shipping and tax. |
| `promo` | `ReactNode` |  | Room for a Promo Code Input. |
| `action` | `ReactNode` |  | Stands at the end, such as a Button to pay. |
| `title` | `string` | `"Your cart"` | What stands over it. |
| `readOnly` | `boolean` | `false` | Only shows it: nothing can be changed. |
| `empty` | `ReactNode` | `"Nothing in it yet"` | What it says when nothing is in it. |
| `currency` | `string` | `"USD"` | The currency, such as `USD`. |
| `locale` | `string` | `"en-US"` | The language of the amounts. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: To the next number or button
- `↑  ↓`: One more, or one less
- `Enter`: Press the button

[Back to the docs](README.md)
