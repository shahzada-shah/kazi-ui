# Streaming Text

Text that appears as it arrives from a model.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/streaming-text-dark.png"><img src="../.github/media/streaming-text-light.png" alt="Streaming Text" width="560"></picture>

- New words fade in, and nothing before them moves
- Read out once it is complete, not word by word
- Paragraphs
- A quiet line until the first words are there

## When to use it

- **Use it when:** An answer arrives bit by bit.
- **Use something else when:** All of it is there already. Let it just be there.

## Usage

```tsx
import { StreamingText } from "kazi-ui";

export function Example() {
  return (
    <StreamingText
      text={
        "The Bay line is the fastest. It takes 18 minutes and leaves every 20.\n\nThe Coast line stops at the lighthouse, so it takes a little longer."
      }
    />
  );
}
```

## Examples

### Before the first words

It keeps the room of one line.

```tsx
<StreamingText streaming className="max-w-sm text-sm" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string` | `""` | What has arrived so far. Give it all of it each time. An empty line starts a new paragraph. |
| `streaming` | `boolean` | `false` | More is on its way. |
| `waitingLabel` | `string` | `"Writing"` | What screen readers hear while nothing has arrived. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
