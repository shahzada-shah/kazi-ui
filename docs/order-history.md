# Order History

Past orders with their status and items.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/order-history-dark.png"><img src="../.github/media/order-history-light.png" alt="Order History" width="560"></picture>

- The number, the date, how it stands, and what it cost
- Each order opens to what was in it
- A line of your own, such as when it comes
- Fits a phone

## When to use it

- **Use it when:** People look for an order, or want to know where it is.
- **Use something else when:** It is a bill to pay or to print. Use Invoice Card.

## Usage

```tsx
import { OrderHistory } from "kazi-ui";

export function Example() {
  return (
    <OrderHistory
      defaultOpen={["HB-2048"]}
      orders={[
        {
          id: "HB-2048",
          date: "2026-06-10",
          state: "sent",
          total: 86,
          note: "It arrives on June 14.",
          items: [
            { name: "Sailor sweater", detail: "Gray, M", quantity: 1, price: 68 },
            { name: "Wool socks", quantity: 2, price: 9 },
          ],
        },
        {
          id: "HB-1977",
          date: "2026-05-02",
          state: "delivered",
          total: 24,
          items: [{ name: "Harbor mug", quantity: 2, price: 12 }],
        },
        {
          id: "HB-1810",
          date: "2026-03-18",
          state: "canceled",
          total: 140,
          items: [{ name: "Raincoat", detail: "L", quantity: 1, price: 140 }],
        },
      ]}
    />
  );
}
```

## Examples

### None yet

Your own words.

```tsx
<OrderHistory orders={[]} empty="You have not ordered anything yet" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Your cart"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `orders` | `readonly Order[]` |  | The orders, with the last one first. |
| `defaultOpen` | `readonly string[]` |  | The orders that are open at the start, by their number. |
| `currency` | `string` | `"USD"` | What the prices are in, such as `EUR`. |
| `locale` | `string` | `"en-US"` | How dates and numbers are written, such as `de-DE`. |
| `labels` | `Partial<Record<OrderState, string>>` |  | The words for how an order stands. |
| `empty` | `ReactNode` | `"Nothing in it yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Enter Space`: Open an order, and close it

[Back to the docs](README.md)
