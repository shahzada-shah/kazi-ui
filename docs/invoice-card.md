# Invoice Card

An invoice with line items, tax and a print view.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/invoice-card-dark.png"><img src="../.github/media/invoice-card-light.png" alt="Invoice Card" width="560"></picture>

- Its number, its state and its days on top
- Who writes it and who pays it
- It works out each line, the subtotal and the total
- Buttons to save and to print it, when you give them something to do
- Buttons stay off the paper
- Also a receipt

## When to use it

- **Use it when:** A company owes you, or you owe a company.
- **Use something else when:** People are still buying. Use Cart Summary.

## Usage

```tsx
"use client";

import { InvoiceCard } from "kazi-ui";

export function Example() {
  return (
    <InvoiceCard
      number="KZ-2026-0142"
      status="open"
      issued="2026-06-01"
      due="2026-06-30"
      from={{ name: "West Bay Ferries", lines: ["Pier 4", "West Bay"] }}
      to={{ name: "Old Harbor Market", lines: ["12 Quay Street"] }}
      lines={[
        {
          label: "Season ticket",
          detail: "June to August",
          price: 240,
          quantity: 3,
        },
        { label: "Bicycle", price: 35, quantity: 2 },
      ]}
      rows={[{ label: "Tax, 8%", value: 63.2 }]}
      onDownload={() => {}}
      onPrint={() => {}}
    />
  );
}
```

## Examples

### A receipt

Another word on top, and a line at the end.

```tsx
<InvoiceCard
  kind="Receipt"
  number="R-0981"
  status="paid"
  issued="2026-06-12"
  lines={[{ label: "Day ticket", price: 14 }]}
  note="Paid with Visa ending in 4242."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `number` | `string` | `"–"` | Its number, as people quote it. |
| `status` | `"draft" \| "open" \| "paid" \| "overdue" \| "void"` | `"open"` |  |
| `issued` | `string` |  | The day it was written, such as `"2026-06-01"`. |
| `due` | `string` |  | The day it has to be paid. |
| `from` | `InvoiceParty` |  | Who writes it. |
| `to` | `InvoiceParty` |  | Who pays it. |
| `lines` | `readonly InvoiceLine[]` | `[]` | What is on it. |
| `rows` | `readonly InvoiceRow[]` | `[]` | What comes on top of the subtotal, such as tax. A discount is below zero. |
| `onDownload` | `() => void` |  | Adds a button to save it. |
| `onPrint` | `() => void` |  | Adds a button to print it. |
| `note` | `ReactNode` |  | A line at the end, such as how to pay. |
| `kind` | `string` | `"Invoice"` | What it is called: an invoice, or a receipt. |
| `currency` | `string` | `"USD"` | The currency, such as `USD`. |
| `locale` | `string` | `"en-US"` | The language of the dates and amounts. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<article>` does.

## Keyboard

- `Tab`: To the buttons

[Back to the docs](README.md)
