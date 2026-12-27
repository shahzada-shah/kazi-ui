# Mention Input

A text field where typing @ suggests people.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/mention-input-dark.png"><img src="../.github/media/mention-input-light.png" alt="Mention Input" width="560"></picture>

- Type the sign, and a list opens at the cursor
- Found by any part of a name
- Backspace takes a whole mention
- Plain text for your app, and who is in it
- Grows with what is written
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People write a comment or a note, and call others in.
- **Use something else when:** They only pick people. Use Tag Input or Dropdown.

## Usage

```tsx
"use client";

import { MentionInput } from "kazi-ui";

export function Example() {
  return (
    <MentionInput
      label="Note"
      defaultValue="@Noor Haddad can you check the west pier?"
      items={[
        { label: "Noor Haddad", value: "noor", hint: "Harbor" },
        { label: "Sam Okafor", value: "sam", hint: "Tickets" },
        { label: "Ines Duarte", value: "ines", hint: "Boats" },
      ]}
      onValueChange={(text, people) => console.log(text, people)}
    />
  );
}
```

## Examples

### Another sign

For places, with #.

```tsx
<MentionInput
  label="Where"
  trigger="#"
  listLabel="Places"
  placeholder="Type # for a place"
  items={[
    { label: "West bay" },
    { label: "Old harbor" },
    { label: "Lighthouse" },
  ]}
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly MentionItem[]` | `[]` | Who or what can be mentioned. |
| `trigger` | `string` | `"@"` | The sign that opens the list. |
| `listLabel` | `string` | `"People"` | What the list is called, for screen readers. |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `value` | `string` |  | The words, when you keep them yourself. A mention is in them as `@Noor Haddad`. |
| `defaultValue` | `string` |  | The words at the start. |
| `onValueChange` | `(value: string, mentions: Mention[]) => void` |  | Called on every change, with the words and with who is mentioned in them. |
| `rows` | `number` | `2` | How many lines are shown at the start. |
| `empty` | `string` | `"Nobody fits that"` | What the list says when nobody fits. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<textarea>` does.

## Keyboard

- `@`: Open the list
- `↑  ↓`: Go through it
- `Enter, Tab`: Pick one
- `Esc`: Close the list
- `Backspace`: Take a whole mention away

[Back to the docs](README.md)
