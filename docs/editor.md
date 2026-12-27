# Editor

A rich text editor with headings, lists and links.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/editor-dark.png"><img src="../.github/media/editor-light.png" alt="Editor" width="560"></picture>

- Bold, italic, underline, two headings, two kinds of list and links
- The browser's own shortcuts and undo
- Gives you clean HTML: nothing in it but what the toolbar can make
- Text that is pasted loses everything else, scripts included
- Label, hint, error and a name in a form

## When to use it

- **Use it when:** People write more than a line and need some shape in it: a post, a note, a description.
- **Use something else when:** Plain words are enough. Use Textarea.

## Usage

```tsx
"use client";

import { Editor } from "kazi-ui";

export function Example() {
  return (
    <Editor
      label="Notes"
      placeholder="What did you decide?"
      onValueChange={(html) => console.log(html)}
    />
  );
}
```

## Examples

### With text in it

Give it HTML. What the toolbar cannot make is left out.

```tsx
<Editor
  label="Release notes"
  hint="Shown to everyone who updates"
  defaultValue="<h3>Winter release</h3><p>Bookings now open <strong>two weeks</strong> earlier.</p><ul><li>Faster search</li><li>A map of every pier</li></ul>"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is written in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `value` | `string` |  | The text as HTML, when you keep it yourself. Tags the toolbar cannot make are left out. |
| `defaultValue` | `string` | `""` | The text at the start. |
| `onValueChange` | `(html: string) => void` |  | Runs on every change, with the text as HTML. An empty one is an empty string. |
| `placeholder` | `string` |  | Shown while there is nothing in it. |
| `name` | `string` |  | The name of the text in a form. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `tools` | `ReactNode` |  | More buttons at the end of the toolbar. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to the toolbar, then to the text
- `← →`: Move along the toolbar
- `⌘B ⌘I ⌘U`: Bold, italic and underline. Ctrl on Windows
- `Esc`: Leave the address of a link

[Back to the docs](README.md)
