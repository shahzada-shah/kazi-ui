# Image Cropper

Crops an image with a frame that can be moved and resized.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/image-cropper-dark.png"><img src="../.github/media/image-cropper-light.png" alt="Image Cropper" width="560"></picture>

- Move the frame or its corners, by hand or with the arrow keys
- The size in pixels, in words
- Gives you the part in pixels of the picture
- The least it can be

## When to use it

- **Use it when:** A picture has to fit somewhere, and people know what matters in it.
- **Use something else when:** Any part will do. Use Aspect Ratio.

## Usage

```tsx
"use client";

import { ImageCropper } from "kazi-ui";

export function Example() {
  return (
    <ImageCropper
      src="/photos/ferry.jpg"
      alt="A ferry on the bay"
      min={20}
      onValueChange={(area) => console.log(area)}
    />
  );
}
```

## Examples

### Only the frame

Without the thirds, and with a part at the start.

```tsx
<ImageCropper
  hideGrid
  src="/photos/fog.jpg"
  alt="A lighthouse in fog"
  min={20}
  defaultValue={{ x: 20, y: 20, width: 48, height: 64 }}
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the picture. |
| `alt` | `string` | `""` | What it shows, for people who cannot see it. |
| `value` | `CropArea` |  | The part to keep, in pixels of the picture, when you keep it yourself. |
| `defaultValue` | `CropArea` |  | The part at the start. Left out, it is most of the picture. |
| `onValueChange` | `(area: CropArea) => void` |  | Runs while the part changes. |
| `min` | `number` | `40` | The least it is wide and high, in pixels of the picture. |
| `hideGrid` | `boolean` | `false` | Leaves out the thirds. |
| `labels` | `{ frame?: string; topLeft?: string; topRight?: string; bottomLeft?: string; bottomRight?: string }` |  | The words screen readers hear. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Goes to the frame, then to each corner
- `Arrow keys`: Move it by a pixel of the picture
- `Shift + Arrow keys`: Move it by ten

[Back to the docs](README.md)
