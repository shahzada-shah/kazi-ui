# Textarea

A text field that grows with what is typed.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/textarea-dark.png"><img src="../.github/media/textarea-light.png" alt="Textarea" width="560"></picture>

- Grows with the text up to a height you set, then scrolls
- A row for buttons inside the box
- Enter to send, for a chat
- A count, hints, errors and a label inside

## When to use it

- **Use it when:** Someone writes more than a line: a message, a note, what went wrong.
- **Use something else when:** One line is enough. Use Input.

## Usage

```tsx
"use client";

import { Textarea } from "kazi-ui";

export function Example() {
  return (
    <Textarea
      label="Note"
      placeholder="What should they know?"
      onValueChange={(note) => console.log(note)}
    />
  );
}
```

## Examples

### A message

With onSend, Enter sends it. It leaves alone the Enter that ends a word in Japanese, Chinese or Korean.

```tsx
<Textarea
  aria-label="Message"
  placeholder="Ask for anything"
  rows={2}
  maxRows={7}
  value={text}
  onValueChange={(text) => console.log(text)}
  onSend={send}
  bar={
    <Button
      size="small"
      icon={<ArrowUpIcon />}
      aria-label="Send"
      onClick={send}
      className="ms-auto"
    />
  }
/>
```

### Counts

With a maxLength it also shows how much there is room for.

```tsx
<Textarea label="About you" count maxLength={140} hint="Shown on your page" />
```

### One height

The same number for both, and it never grows.

```tsx
<Textarea label="Address" rows={4} maxRows={4} />
```

### Your own style

Your classes go on the outside. Everything else goes to the text field itself.

```tsx
<Textarea
  aria-label="Yours"
  rows={2}
  defaultValue="Yours"
  className="font-mono"
/>
<Textarea
  aria-label="Built in"
  rows={2}
  defaultValue="Built in"
  theme="dark"
  corners="rounded"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is in it, when you keep it yourself. |
| `defaultValue` | `string` |  | What is in it at the start. |
| `rows` | `number` | `3` | How many lines it starts with. |
| `maxRows` | `number` | `10` | It grows with the text up to this many lines, and scrolls from there. The same number as `rows` keeps it still. |
| `bar` | `ReactNode` |  | A row under the text, inside the box, such as buttons that send or attach. |
| `onSend` | `(value: string) => void` |  | Makes Enter send it, and Shift and Enter start a new line. |
| `label` | `string` |  | What goes in it. |
| `labelAt` | `"above" \| "inside"` | `"above"` | Above the field, or inside it, from where it steps up once there is something to read. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `count` | `boolean` | `false` | Counts the characters. With a `maxLength` it shows how many are left near the end. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change, with the text. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<textarea>` does.

## Keyboard

- `Enter`: Start a new line, or send it with `onSend`
- `Shift Enter`: Start a new line with `onSend`

[Back to the docs](README.md)
