# Image References

Reference images for a generator, each with a strength.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/image-references-dark.png"><img src="../.github/media/image-references-light.png" alt="Image References" width="560"></picture>

- A slider for how much each one counts
- Adds pictures from a dialog, or dropped on it
- Takes one away
- Waits while your app stores them, and says when that failed
- A most there can be

## When to use it

- **Use it when:** People show a model what they mean.
- **Use something else when:** Files go along with a message. Use Attachment.

## Usage

```tsx
import { ImageReferences } from "kazi-ui";

export function Example() {
  return (
    <ImageReferences
      defaultValue={[
        { id: "1", name: "The pier", picture: "/photos/pier.jpg", weight: 0.8 },
        {
          id: "2",
          name: "Evening light",
          picture: "/photos/dusk.jpg",
          weight: 0.35,
        },
      ]}
    />
  );
}
```

## Examples

### No more fit

The field says so.

```tsx
<ImageReferences
  max={1}
  defaultValue={[
    { id: "1", name: "Mist", picture: "/photos/fog.jpg", weight: 0.5 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `readonly ImageReference[]` |  | The pictures, when you keep them yourself. |
| `defaultValue` | `readonly ImageReference[]` |  | The pictures at the start. |
| `onValueChange` | `(value: readonly ImageReference[]) => void` |  | Runs with all of them on every change. |
| `onAdd` | `(files: readonly File[]) => readonly ImageReference[] \| Promise<readonly ImageReference[]> \| void` |  | Runs with the pictures people chose. Give them back with an address, and they are added. |
| `max` | `number` |  | The most there can be. |
| `label` | `string` |  | What they are, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `disabled` | `boolean` |  | Off: they can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: From slider to button
- `← →`: Less, more
- `Enter Space`: Add a picture

[Back to the docs](README.md)
