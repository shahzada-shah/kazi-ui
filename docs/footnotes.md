# Footnotes

Small numbers in the text that open their note right there.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/footnotes-dark.png"><img src="../.github/media/footnotes-light.png" alt="Footnotes" width="560"></picture>

- Write [1] in the text, and it becomes a mark
- A press opens the note without leaving the line
- All notes in a list at the end, each with a way back
- Works inside of other elements too

## When to use it

- **Use it when:** Something is worth saying, but not in the sentence.
- **Use something else when:** The note is a source from an assistant. Use Citations.

## Usage

```tsx
import { Footnotes } from "kazi-ui";

export function Example() {
  return (
    <Footnotes
      notes={[
        "Low water is the hour before and after the lowest point.",
        "It is 41 meters wide. The boat is 34 meters long.",
      ]}
    >
      <p>
        The ferry can only turn at low water [1], when the current lets go of the pier. There is room
        for the boat and not much more [2].
      </p>
    </Footnotes>
  );
}
```

## Examples

### Without the list

Only the marks, for a short text.

```tsx
<Footnotes list={false} notes={["We counted for a week in May."]}>
  <p>About nine hundred people take the first boat [1].</p>
</Footnotes>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The text. Write `[1]` where the first note belongs. |
| `notes` | `readonly ReactNode[]` | `[]` | The notes, in order. |
| `label` | `string` | `"Notes"` | What stands over the list of notes. |
| `list` | `boolean` | `true` | Lists all notes under the text too, for print and for reading them in one go. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to a mark
- `Enter, Space`: Open its note
- `Esc`: Close it

[Back to the docs](README.md)
