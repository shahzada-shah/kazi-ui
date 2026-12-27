# Attachment

A file with its type, name and size.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/attachment-dark.png"><img src="../.github/media/attachment-light.png" alt="Attachment" width="560"></picture>

- A sign for pictures, films, sounds, code, text and archives
- A small picture in its place
- Buttons to download it and to take it away, each with a name

## When to use it

- **Use it when:** A message or a form has files with it.
- **Use something else when:** People pick the files here. Use File Input.

## Usage

```tsx
"use client";

import { Attachment } from "kazi-ui";

export function Example() {
  return (
    <Attachment
      name="timetable-summer.pdf"
      bytes={248000}
      href="/sounds/harbor.m4a"
      onRemove={() => console.log("Gone")}
    />
  );
}
```

## Examples

### Kinds

The end of the name says what it is.

```tsx
<div className="grid w-full max-w-xs gap-2">
  <Attachment name="pier.jpg" bytes={1840000} preview="/photos/pier.jpg" />
  <Attachment name="bells.m4a" bytes={147000} />
  <Attachment name="boats.json" bytes={2100} />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `"File"` | The name of the file. |
| `bytes` | `number` |  | How large it is, in bytes. |
| `href` | `string` |  | Where it is. Adds a button to download it. |
| `onRemove` | `() => void` |  | Adds a button to take it away. |
| `preview` | `string` |  | A small picture of it, in place of the sign. |
| `removeLabel` | `string` | `"Remove"` | What the buttons are called. |
| `downloadLabel` | `string` | `"Download"` | What the button that downloads it is called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
