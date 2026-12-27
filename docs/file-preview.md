# File Preview

Shows the pages of a document, with thumbnails and zoom.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/file-preview-dark.png"><img src="../.github/media/file-preview-light.png" alt="File Preview" width="560"></picture>

- Small pages at the side, and a large one
- Zoom with buttons, keys, a wheel or two fingers
- Which page it is, and how many there are
- A button that saves the file
- Pages as pictures, or drawn by you

## When to use it

- **Use it when:** People want to see what is in a file before they open it.
- **Use something else when:** It only has to be named. Use Attachment.

## Usage

```tsx
import { FilePreview } from "kazi-ui";

export function Example() {
  return (
    <FilePreview
      name="timetable.pdf"
      detail="PDF, 3 pages"
      href="/pages/timetable-1.svg"
      height="26rem"
      pages={[
        { picture: "/pages/timetable-1.svg" },
        { picture: "/pages/timetable-2.svg" },
        { picture: "/pages/timetable-3.svg" },
      ]}
    />
  );
}
```

## Examples

### One page

Without the small ones.

```tsx
<FilePreview
  name="notice.pdf"
  hideThumbnails
  height="20rem"
  pages={[{ picture: "/pages/timetable-3.svg" }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `"File"` | The name of the file. |
| `detail` | `string` |  | A few words more, such as `PDF, 2 MB`. |
| `pages` | `readonly Page[]` | `[]` | Its pages. |
| `page` | `number` |  | The page that shows, from 1, when you keep it yourself. |
| `defaultPage` | `number` | `1` | The page that shows at the start. |
| `onPageChange` | `(page: number) => void` |  | Runs when another page shows. |
| `ratio` | `string` | `"3 / 4"` | The shape of a page, as `"3 / 4"`. |
| `href` | `string` |  | The address of the file. With it there is a button that saves it. |
| `hideThumbnails` | `boolean` | `false` | Leaves out the small pages at the side. |
| `height` | `string` | `"28rem"` | How high it is, such as `28rem`. |
| `empty` | `ReactNode` | `"There is nothing to show of this file"` | What it says without any pages. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `← →`: The page before, the next one, while all of it shows
- `+ −`: Closer, further away
- `0`: All of it

[Back to the docs](README.md)
