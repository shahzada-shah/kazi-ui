# Folder Preview

A folder that shows the first files inside it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/folder-preview-dark.png"><img src="../.github/media/folder-preview-light.png" alt="Folder Preview" width="560"></picture>

- The first three files look out of it
- They fan out on hover, and when the keyboard reaches it
- Pictures, or a sheet with an icon
- How many files there are
- A link, a button, or only a picture of a folder
- Three sizes

## When to use it

- **Use it when:** People look for a folder by what is in it.
- **Use something else when:** There are many folders. Use Tree View.

## Usage

```tsx
"use client";

import { FolderPreview } from "kazi-ui";

export function Example() {
  return (
    <FolderPreview
      name="Harbor photos"
      count={24}
      files={[
        { name: "Pier.jpg", picture: "/photos/pier.jpg" },
        { name: "Ferry.jpg", picture: "/photos/ferry.jpg" },
        { name: "Dusk.jpg", picture: "/photos/dusk.jpg" },
      ]}
      onOpen={() => {}}
    />
  );
}
```

## Examples

### A few of them

With files of all kinds, and an empty one.

```tsx
<FolderPreview
  size="small"
  name="Papers"
  files={[{ name: "Plan.pdf" }, { name: "Crew.xlsx", icon: <GridIcon /> }]}
  href="#papers"
/>
<FolderPreview
  size="small"
  name="One photo"
  files={[{ name: "Fog.jpg", picture: "/photos/fog.jpg" }]}
  href="#photo"
/>
<FolderPreview size="small" name="New folder" href="#new" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `"Folder"` | What it is called. |
| `files` | `readonly FolderFile[]` | `[]` | What is in it. The first three look out of it. |
| `count` | `number` | `files.length` | How many there are, when you do not give all of them. |
| `countLabel` | `(count: number) => string` | `(many) => (many === 0 ? "Empty" : many === 1 ? "1 file" : `${many} files`)` | Writes that number. |
| `href` | `string` |  | Makes it a link. |
| `onOpen` | `() => void` |  | Makes it a button. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How wide it is. |
| `disabled` | `boolean` | `false` |  |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the folder
- `Enter`: Open it

[Back to the docs](README.md)
