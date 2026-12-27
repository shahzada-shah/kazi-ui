# Wishlist

Saved products with a price and a button to move them to the cart.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/wishlist-dark.png"><img src="../.github/media/wishlist-light.png" alt="Wishlist" width="560"></picture>

- A picture, the name and the price
- Moves one to the cart, and waits for your app
- Takes one off the list
- The rest closes up, and screen readers hear what happened

## When to use it

- **Use it when:** People save things they are not sure about yet.
- **Use something else when:** They are about to pay. Use Cart Summary.

## Usage

```tsx
"use client";

import { Wishlist } from "kazi-ui";

export function Example() {
  return (
    <Wishlist
      onMoveToCart={() => new Promise((done) => setTimeout(done, 900))}
      defaultItems={[
        {
          id: "1",
          name: "Raincoat",
          detail: "Dark gray, L",
          price: 140,
          picture: "/photos/fog.jpg",
          href: "#",
        },
        {
          id: "2",
          name: "Print of the pier",
          detail: "50 by 70 centimeters",
          price: 32,
          picture: "/photos/pier.jpg",
          href: "#",
        },
      ]}
    />
  );
}
```

## Examples

### Nothing on it

Your own words.

```tsx
<Wishlist empty="Press the heart on anything you like" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Your cart"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `items` | `readonly Item[]` |  | What is on the list, when you keep it yourself. |
| `defaultItems` | `readonly Item[]` | `[]` | What is on it at the start. |
| `onItemsChange` | `(items: readonly Item[]) => void` |  | Runs with everything that is left, on every change. |
| `onMoveToCart` | `(item: Item) => void \| Promise<unknown>` |  | Puts one in the cart. With a promise it waits. It then leaves the list. |
| `currency` | `string` | `"USD"` | What the prices are in, such as `EUR`. |
| `locale` | `string` | `"en-US"` | How numbers are written, such as `de-DE`. |
| `empty` | `ReactNode` | `"Nothing in it yet"` | What it says when nothing is on it. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
