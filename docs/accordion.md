# Accordion

Rows that open to show more.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/accordion-dark.png"><img src="../.github/media/accordion-light.png" alt="Accordion" width="560"></picture>

- A hairline between the rows, one card, or a card for each
- One open at a time, or several
- An arrow that turns over, or a plus that lies down
- Icons, hints and quiet letters at the end

## When to use it

- **Use it when:** There is a lot to read, and most people need one part of it: common questions, or the steps of a booking.
- **Use something else when:** Everyone needs all of it. Leave it open on the page. For a few parts of equal weight, use Tabs.

## Usage

```tsx
import { Accordion } from "kazi-ui";

export function Example() {
  return (
    <Accordion
      items={[
        { title: "When can I arrive?", content: "Any time after three." },
        {
          title: "Can I bring a dog?",
          content: "One is fine on the ground floor.",
        },
      ]}
    />
  );
}
```

## Examples

### On a card

An icon at the front, and what is inside in a word at the end.

```tsx
<Accordion
  variant="card"
  items={[
    {
      title: "Dates",
      icon: <CalendarIcon />,
      detail: "3 nights",
      content: "Friday the 14th to Monday the 17th.",
    },
    {
      title: "Payment",
      icon: <CreditCardIcon />,
      detail: "On arrival",
      content: "You pay at the desk.",
    },
    {
      title: "Keys",
      icon: <KeyIcon />,
      detail: "Two",
      content: "Bring them back to the desk.",
    },
  ]}
/>
```

### Several open

For people who read more than one.

```tsx
<Accordion
  mode="multiple"
  variant="split"
  sign="plus"
  items={questions}
  defaultValue={["When can I arrive?", "Can I bring a dog?"]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly AccordionItem[]` | `[]` | The rows, with what is folded away in them. |
| `mode` | `"single" \| "multiple"` | `"single"` | One open at a time, or as many as people like. |
| `value` | `readonly string[]` |  | Which rows are open, by value. |
| `defaultValue` | `readonly string[]` | `[]` | Which rows are open at the start. |
| `onValueChange` | `(value: string[]) => void` |  | Runs when a row opens or closes, with all that are open. |
| `variant` | `"line" \| "card" \| "split"` | `"line"` | Rows with a hairline between them, one card around all of them, or a card for each. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the rows are. |
| `sign` | `"chevron" \| "plus"` | `"chevron"` | What shows that a row opens. |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the titles as headings, so they fit in the outline of the page. |
| `smooth` | `boolean` | `false` | Grows and shrinks in one calm move when what is in an open row changes. |
| `openMotion` | `"unfold" \| "settle" \| "none"` | `"settle"` | How it opens: it unfolds, the words also settle into place, or it is there at once. |
| `openSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter Space`: Open or close a row
- `↑ ↓`: Go to the title before or after
- `Home End`: Go to the first or the last

[Back to the docs](README.md)
