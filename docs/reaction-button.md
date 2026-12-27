# Reaction Button

An emoji with a count.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/reaction-button-dark.png"><img src="../.github/media/reaction-button-light.png" alt="Reaction Button" width="560"></picture>

- Any emoji or icon, with a count that rolls
- Gray until pressed, always in color, or never
- Two small ways to move, three sizes

## When to use it

- **Use it when:** People answer something without writing: a message, a comment, an answer from an agent.
- **Use something else when:** The answer has to be counted on, such as an approval. Use Button. For a rating from one to five, show the five.

## Usage

```tsx
"use client";

import { ReactionButton } from "kazi-ui";

export function Example() {
  return (
    <ReactionButton emoji="❤️" label="Heart" count={12} onPressedChange={(on) => console.log(on)} />
  );
}
```

## Examples

### A few in a row

Give each a label, since a screen reader has words of its own for an emoji.

```tsx
<ReactionButton emoji="❤️" label="Heart" count={12} defaultPressed />
<ReactionButton emoji="🎉" label="Party" count={2} defaultPressed />
<ReactionButton emoji="👍" label="Thumbs up" count={5} />
```

### An icon

Anything you can draw works in place of an emoji.

```tsx
<ReactionButton emoji={<HeartIcon />} label="Like" count={42} pop="tilt" />
```

### One or the other

Keep the state yourself, and one press can let go of another.

```tsx
<ReactionButton
  emoji={<ThumbsUpIcon />}
  label="Helpful"
  pressed={answer === "yes"}
  onPressedChange={(on) => setAnswer(on ? "yes" : null)}
/>
<ReactionButton
  emoji={<ThumbsDownIcon />}
  label="Not helpful"
  pressed={answer === "no"}
  onPressedChange={(on) => setAnswer(on ? "no" : null)}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `emoji` | `ReactNode` | `"👍"` | The emoji, or any icon. |
| `label` | `string` |  | What it means, for screen readers. They read an emoji in their own words. |
| `count` | `number` |  | How many there are. It goes up and down by one with this person, unless you keep the state yourself. Nothing is shown for none. |
| `pressed` | `boolean` |  | Whether this person has reacted. |
| `defaultPressed` | `boolean` | `false` | Whether they have at the start, when you do not keep the state yourself. |
| `onPressedChange` | `(pressed: boolean) => void` |  | Runs on every change. |
| `color` | `"always" \| "pressed" \| "never"` | `"pressed"` | When the emoji has its colors. Until then it is gray, so a page full of them stays calm. |
| `pop` | `"hop" \| "tilt" \| "none"` | `"hop"` | What the emoji does when it is pressed. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `locale` | `string` | `"en-US"` | How the number is written, by language. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space`: Add it or take it back

[Back to the docs](README.md)
