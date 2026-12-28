# Read Along

An article read aloud, with the sentence that is being read marked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/read-along-dark.png"><img src="../.github/media/read-along-light.png" alt="Read Along" width="560"></picture>

- Marks the sentence that is read
- Press a sentence to hear it from there
- Paragraphs stay paragraphs
- All the keys of the Audio Player

## When to use it

- **Use it when:** You have a recording of the text and know when each sentence starts.
- **Use something else when:** There is only sound. Use the Audio Player.

## Usage

```tsx
import { ReadAlong } from "kazi-ui";

export function Example() {
  return (
    <ReadAlong
      src="/harbor.m4a"
      seconds={24}
      sentences={[
        { at: 0, text: "The first boat leaves before the sun is up." },
        { at: 5, text: "Nobody talks much, and the coffee is too hot to drink." },
        { at: 11, text: "Then the lamps on the pier go out, one after the other.", opens: true },
        { at: 17, text: "That is how you know that the day has started." },
      ]}
    />
  );
}
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the sound. |
| `title` | `string` | `"Sound"` | What it is called. |
| `detail` | `ReactNode` |  | Who it is by, or where it is from. |
| `image` | `ReactNode` |  | A small picture: its address, or an element of your own. |
| `seconds` | `number` | `0` | How long it is, in seconds, for a sound that does not say so itself, such as a recording. |
| `sentences` | `readonly SpokenSentence[]` |  | The text, sentence by sentence, with the moment each one starts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<audio>` does.

## Keyboard

- `Tab`: Go to the sentence that is read
- `↑ ↓`: To another sentence
- `Enter, Space`: Hear it from there

[Back to the docs](README.md)
