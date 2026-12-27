# Radio Group

A short list where only one option can be picked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/radio-group-dark.png"><img src="../.github/media/radio-group-light.png" alt="Radio Group" width="560"></picture>

- Plain lines or cards, under each other or side by side
- A dot that glides from one to the next
- Hints, prices and icons
- An error in words when nothing is picked

## When to use it

- **Use it when:** People pick exactly one out of a few, and it helps to see all of them with a word about each.
- **Use something else when:** There are more than six or so. Use Dropdown. For two or three short words in a toolbar, use Toggle Button Group.

## Usage

```tsx
"use client";

import { RadioGroup } from "kazi-ui";

export function Example() {
  return (
    <RadioGroup
      label="Where would you like to sit?"
      items={["Quiet room", "By the window", "Anywhere"]}
      onValueChange={(seat) => console.log(seat)}
    />
  );
}
```

## Examples

### Cards

A hint under the words, and a price at the end.

```tsx
<RadioGroup
  variant="card"
  label="Delivery"
  defaultValue="post"
  items={[
    {
      value: "post",
      label: "By post",
      hint: "Three to five days",
      detail: "Free",
    },
    {
      value: "courier",
      label: "Courier",
      hint: "Tomorrow before noon",
      detail: "$12",
    },
    {
      value: "pickup",
      label: "Pick it up",
      hint: "Ready in an hour",
      detail: "Free",
    },
  ]}
/>
```

### Side by side

For short words. They wrap when there is no room.

```tsx
<RadioGroup
  inline
  label="Size"
  items={["Small", "Medium", "Large"]}
  defaultValue="Medium"
/>
```

### In a form

With a name it is sent along, and required asks for an answer.

```tsx
<RadioGroup
  label="How often?"
  name="often"
  required
  items={["Every day", "Once a week"]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | The question. It is shown above the choices. |
| `hint` | `ReactNode` |  | A line under the question that helps. |
| `error` | `ReactNode` |  | What is wrong, such as that nothing is picked. It is read out. |
| `items` | `readonly (string \| RadioItem)[]` | `[]` | The choices: plain words, or items with a hint, a price or an icon. |
| `value` | `string \| null` |  | What is picked, by value. |
| `defaultValue` | `string \| null` | `null` | What is picked at the start, when you do not keep the value yourself. |
| `onValueChange` | `(value: string) => void` |  | Runs when another one is picked. |
| `variant` | `"plain" \| "card"` | `"plain"` | Plain lines, or cards that can be pressed anywhere. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `inline` | `boolean` | `false` | Puts them beside each other, on more rows when there is no room. |
| `dotMotion` | `"glide" \| "pop" \| "none"` | `"glide"` | How the dot changes places: it glides to the new one, pops up there, or is there at once. |
| `dotSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `name` | `string` |  | The name of the value in a form. |
| `required` | `boolean` |  | Has the form ask for an answer. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: Pick the one before or after
- `Space`: Pick the one the keyboard is on
- `Tab`: Go past the whole group

[Back to the docs](README.md)
