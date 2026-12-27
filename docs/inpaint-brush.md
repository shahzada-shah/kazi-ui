# Inpaint Brush

A brush to mark the part of an image that should change.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/inpaint-brush-dark.png"><img src="../.github/media/inpaint-brush-light.png" alt="Inpaint Brush" width="560"></picture>

- Paint, erase, take back and clear
- A brush of any size, also from the keyboard
- The mask as a picture, white where something should change
- Works with a mouse, a pen, a finger and the keyboard alone
- Stripes that can be seen on any picture

## When to use it

- **Use it when:** People ask a model to change only a part of a picture.
- **Use something else when:** They cut it to a shape. Use Image Cropper.

## Usage

```tsx
"use client";

import { InpaintBrush } from "kazi-ui";

export function Example() {
  return (
    <InpaintBrush
      src="/photos/pier.jpg"
      alt="A pier at the sea"
      ratio="3 / 2"
      onValueChange={() => {}}
    />
  );
}
```

## Examples

### Something is painted

It starts with a mask you give it.

```tsx
<InpaintBrush
  src="/photos/ferry.jpg"
  alt="A ferry"
  ratio="3 / 2"
  defaultSize={12}
  defaultValue={[
    {
      kind: "paint",
      size: 14,
      points: [
        [30, 34],
        [48, 30],
        [66, 36],
      ],
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the picture. |
| `alt` | `string` | `""` | What it shows, for screen readers. |
| `ratio` | `string` | `"4 / 3"` | The shape of the picture, as `"4 / 3"`. |
| `value` | `readonly MaskMark[]` |  | What was painted, when you keep it yourself. |
| `defaultValue` | `readonly MaskMark[]` | `[]` | What is painted at the start. |
| `onValueChange` | `(value: readonly MaskMark[], mask: string) => void` |  | Runs after every stroke, with the mask as a picture: white where something should change. It is empty when nothing is painted. |
| `defaultSize` | `number` | `8` | How wide the brush is at the start, in hundredths of the width. |
| `label` | `string` | `"What should change"` | What the picture is for, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↑ ↓ ← →`: Move the brush, and with Shift further
- `Space Enter`: Put it down, and lift it again
- `[ ]`: A smaller brush, a larger one
- `E`: Paint or erase
- `⌘ Z`: Take back
- `Escape`: Leave out this stroke

[Back to the docs](README.md)
