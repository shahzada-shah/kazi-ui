# Ticket Stub

A ticket with a stub that comes off once it is used.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/ticket-stub-dark.png"><img src="../.github/media/ticket-stub-light.png" alt="Ticket Stub" width="560"></picture>

- Cut out where it tears, on any background
- The facts of the ticket, and a stub for a code
- The stub at the end, or at the foot for a phone
- A used ticket has no stub, and says so

## When to use it

- **Use it when:** It lets someone in: a trip, a show, a meal.
- **Use something else when:** It is proof of a payment. Use an Invoice Card.

## Usage

```tsx
import { TicketStub } from "kazi-ui";

export function Example() {
  return (
    <TicketStub
      from="Bay line"
      title="North pier to the island"
      code="KZ 482"
      fields={[
        { label: "Day", value: "May 4" },
        { label: "Leaves", value: "7:40" },
        { label: "Seat", value: "12A" },
      ]}
    />
  );
}
```

## Examples

### With a code to scan

Anything fits on the stub.

```tsx
<TicketStub
  side="bottom"
  className="max-w-72"
  title="Night boat"
  stub={
    <QrCode size="small" value="https://example.com/t/482" label="Ticket 482" />
  }
  fields={[
    { label: "Day", value: "May 4" },
    { label: "Cabin", value: "7" },
  ]}
/>
```

### Used

The stub is gone, and so is the reason to press anything.

```tsx
<TicketStub
  used
  from="Bay line"
  title="Island to the north pier"
  fields={[
    { label: "Day", value: "May 2" },
    { label: "Seat", value: "4C" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Ticket"` | What it is for. |
| `from` | `ReactNode` |  | A small line over the title, such as who gives it. |
| `fields` | `readonly TicketField[]` | `[]` | The facts on it, such as the day and the seat. |
| `code` | `string` |  | The number on the stub. |
| `stub` | `ReactNode` |  | What is on the stub, such as a QR Code. |
| `used` | `boolean` | `false` | It has been used. The stub is gone, and what is left turns quiet. |
| `usedLabel` | `string` | `"Used"` | What it says once it is used. |
| `side` | `"end" \| "bottom"` | `"end"` | The stub at the end, or at the foot for a narrow place. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
