# Shipping Calculator

Looks up what shipping to an address costs.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/shipping-calculator-dark.png"><img src="../.github/media/shipping-calculator-light.png" alt="Shipping Calculator" width="560"></picture>

- The country, the postal code and the way to send it
- The answer as a sentence, which is read out
- Waits for your app, and says when that failed, or when you do not send there
- Says what is missing in the form

## When to use it

- **Use it when:** People want to know the whole price before they start to pay.
- **Use something else when:** They write their address to order. Use Form.

## Usage

```tsx
"use client";

import { ShippingCalculator } from "kazi-ui";

export function Example() {
  return (
    <ShippingCalculator
      countries={[
        { value: "US", label: "United States" },
        { value: "NO", label: "Norway" },
        { value: "JP", label: "Japan" },
      ]}
      onEstimate={() => [
        { id: "ground", name: "Standard", price: 6.5, arrives: "June 17 to 20" },
        { id: "air", name: "Express", price: 18, arrives: "June 14" },
      ]}
    />
  );
}
```

## Examples

### For a place you know

It shows the answer at once.

```tsx
<ShippingCalculator
  hidePostcode
  countries={[{ value: "NO", label: "Norway" }]}
  defaultDestination={{ country: "NO" }}
  defaultOptions={[
    { id: "boat", name: "By boat", price: 0, arrives: "in about a week" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Delivery costs"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `autofill` | `boolean` |  | Lets the browser fill in what people saved. |
| `countries` | `readonly { value: string; label: string }[]` | `[]` | The countries you send to. |
| `onEstimate` | `(to: ShippingDestination) => readonly Option[] \| Promise<readonly Option[]>` |  | Finds what there is for a place. With a promise it waits, and says when that failed. |
| `defaultDestination` | `Partial<ShippingDestination>` |  | What is filled in at the start. |
| `defaultOptions` | `readonly Option[]` |  | What is found at the start. |
| `onValueChange` | `(option: Option \| null) => void` |  | Runs when an option is chosen, and with nothing when the place changes. |
| `hidePostcode` | `boolean` | `false` | Leaves out the postal code. |
| `currency` | `string` | `"USD"` | What the prices are in, such as `EUR`. |
| `locale` | `string` | `"en-US"` | How numbers are written, such as `de-DE`. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
