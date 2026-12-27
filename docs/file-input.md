# File Input

A field to pick or drop a file.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/file-input-dark.png"><img src="../.github/media/file-input-light.png" alt="File Input" width="560"></picture>

- The name and the size of what was picked
- Press anywhere on it, or drop a file on it
- A cross to take it away again
- Label, hint and error, in the sizes of Input
- The browser's real field under it, so forms work as they always do

## When to use it

- **Use it when:** A form needs one file: a contract, a picture, a table.
- **Use something else when:** The file is written in the browser. Use Textarea or Editor.

## Usage

```tsx
"use client";

import { FileInput } from "kazi-ui";

export function Example() {
  return (
    <FileInput
      label="Contract"
      hint="PDF, up to 10 MB"
      accept=".pdf"
      onValueChange={(file) => console.log(file)}
    />
  );
}
```

## Examples

### Something is wrong

Say what it was, and what works.

```tsx
<FileInput
  label="Your picture"
  accept="image/*"
  error="That file is 24 MB. The most is 10 MB."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `onValueChange` | `(file: File \| null) => void` |  | Runs with the file someone picks, or null when they take it away. |
| `placeholder` | `string` | `"Choose a file"` | What the field says before there is a file. |
| `clearLabel` | `string` | `"Take the file away"` | What the cross is called, for screen readers. |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Enter`: Choose a file
- `Tab`: Go on to the cross

[Back to the docs](README.md)
