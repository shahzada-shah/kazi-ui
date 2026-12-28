# Payment Methods

Saved cards, plus a form to add one.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/payment-methods-dark.png"><img src="../.github/media/payment-methods-light.png" alt="Payment Methods" width="560"></picture>

- Four digits, a date, and which one is the default
- A new card is checked while nothing is sent: its number, date and code
- The number is spaced out while people type
- It knows whose card it is from the first digits
- Browsers can fill it in
- It asks before a card is taken away
- What was typed is gone from the page once it is saved

## When to use it

- **Use it when:** People keep a card for the next time.
- **Use something else when:** Your payment company has a form of its own that you must use. Show only the list then.

## Usage

```tsx
"use client";

import { PaymentMethods } from "kazi-ui";

export function Example() {
  return (
    <PaymentMethods
      description="Used for your season ticket."
      defaultCards={[
        {
          id: "1",
          brand: "visa",
          last4: "4242",
          expires: "2029-04",
          name: "Amira Kato",
        },
        {
          id: "2",
          brand: "mastercard",
          last4: "4444",
          expires: "2028-11",
          name: "Harbor account",
        },
      ]}
      onRemove={() => {}}
      onAdd={(card) => ({
        id: card.number.slice(-4),
        brand: card.brand,
        last4: card.number.slice(-4),
        expires: card.expires,
        name: card.name,
      })}
    />
  );
}
```

## Examples

### No card yet

It says so.

```tsx
<PaymentMethods title="Cards" defaultCards={[]} onAdd={() => {}} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Payment methods"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `cards` | `readonly SavedCard[]` |  | The cards that were saved, when you keep them yourself. |
| `defaultCards` | `readonly SavedCard[]` | `[]` | The cards at the start. |
| `main` | `string` |  | The one that is used unless people say otherwise. |
| `defaultMain` | `string` |  | The one that is used at the start. |
| `onMainChange` | `(id: string) => void` |  | Runs when another one is to be used. |
| `onRemove` | `(id: string) => unknown` |  | Runs when one is taken away. When it gives a promise, the row waits for it. |
| `onAdd` | `(card: CardDetails) => SavedCard \| void \| Promise<SavedCard \| void>` |  | Runs with a new card. Send it to your payment company and give back what to show. Without it, none can be added. |
| `autofill` | `boolean` |  | Lets the browser fill in what people saved. |
| `empty` | `ReactNode` | `"No card yet"` | What it says without a card. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: To the next field or button
- `Enter`: Save the card

[Back to the docs](README.md)
