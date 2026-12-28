# Glossary Term

A word in the text that says what it means when it is pressed.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/glossary-term-dark.png"><img src="../.github/media/glossary-term-light.png" alt="Glossary Term" width="560"></picture>

- Stays in the line, and breaks with it
- Says what kind of word it is
- A link for more
- Works by touch and from the keyboard, not only with a mouse

## When to use it

- **Use it when:** Some readers know the word, and some do not.
- **Use something else when:** Everyone has to read it. Say it in the text.

## Usage

```tsx
import { GlossaryTerm } from "kazi-ui";

export function Example() {
  return (
    <p>
      Wait until the{" "}
      <GlossaryTerm
        detail="noun"
        meaning="The short time when the tide does not run in or out."
        href="#slack-water"
      >
        slack water
      </GlossaryTerm>{" "}
      has passed before you let go of the rope.
    </p>
  );
}
```

## Examples

### Another form of the word

The text says it one way, the glossary another.

```tsx
<p>
  Both boats were{" "}
  <GlossaryTerm term="Moor" detail="verb" meaning="To tie a boat to something that does not move.">
    moored
  </GlossaryTerm>{" "}
  by noon.
</p>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The word in the text. |
| `meaning` | `ReactNode` |  | What it means, in a sentence or two. |
| `term` | `string` |  | The word as it stands in the glossary, when the text has another form of it. |
| `detail` | `string` |  | How it is said, or what kind of word it is. |
| `href` | `string` |  | Where there is more to read. |
| `linkLabel` | `string` | `"Read more"` | What the link says. |
| `className` | `string` |  | Your own classes for the word. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the word. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Tab`: Go to the word
- `Enter, Space`: Open what it means
- `Esc`: Close it

[Back to the docs](README.md)
