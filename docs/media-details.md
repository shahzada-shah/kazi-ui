# Media Details

The prompt, model and settings behind a generated image.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/media-details-dark.png"><img src="../.github/media/media-details-light.png" alt="Media Details" width="560"></picture>

- The prompt and every setting beside the picture
- Each one can be copied, or all at once
- In a panel, or without one for inside of a Dialog
- Room for buttons of your own

## When to use it

- **Use it when:** People want to make another one like it.
- **Use something else when:** They change the settings. Use Property Inspector.

## Usage

```tsx
import { MediaDetails } from "kazi-ui";

export function Example() {
  return (
    <MediaDetails
      picture="/photos/dusk.jpg"
      alt="The harbor in the evening"
      prompt="The harbor in the evening, seen from the water, calm sea, long shadows"
      details={[
        { label: "Model", value: "Harbor Image 2" },
        { label: "Size", value: "1536 × 1024" },
        { label: "Seed", value: 48213077 },
        { label: "Steps", value: 28 },
      ]}
    />
  );
}
```

## Examples

### Without a panel

With a button at the end.

```tsx
<MediaDetails
  variant="plain"
  title="Mist"
  picture="/photos/fog.jpg"
  alt="Mist over the water"
  details={[{ label: "Seed", value: 1207 }]}
  end={
    <Button size="small" variant="soft">
      Make another
    </Button>
  }
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"How it was made"` | What it is called. |
| `picture` | `string` |  | The address of a small picture of it. |
| `alt` | `string` | `""` | What the picture shows, for screen readers. |
| `prompt` | `string` |  | The words it was made from. |
| `details` | `readonly MediaDetail[]` | `[]` | The settings it was made with, in order. |
| `end` | `ReactNode` |  | Something at the end, such as buttons. |
| `variant` | `"card" \| "plain"` | `"card"` | In a panel, or without one for inside of a Dialog. |
| `labels` | `{ prompt?: string; copy?: string; copyAll?: string }` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
