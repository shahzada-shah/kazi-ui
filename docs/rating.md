# Rating

A star rating, to give or only to show.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/rating-dark.png"><img src="../.github/media/rating-light.png" alt="Rating" width="560"></picture>

- Real radio buttons under the stars, so keys and forms work
- Shows what you would pick before you do
- Stars fill one after the other
- Only to look at, for a score
- Any number of stars, in three sizes
- Label, hint and error

## When to use it

- **Use it when:** People say how much they liked something, and you count it.
- **Use something else when:** Yes or no is enough. Use Reaction Button.

## Usage

```tsx
"use client";

import { Rating } from "kazi-ui";

export function Example() {
  return (
    <Rating label="How was the trip?" onValueChange={(stars) => console.log(stars)} />
  );
}
```

## Examples

### Only to look at

It is read out as one thing.

```tsx
<Rating readOnly value={4} label="North pier" />
<Rating readOnly size="small" value={3} label="Old town" />
```

### An answer is needed

Say so once someone tries to go on.

```tsx
<Rating label="Food on board" error="Pick at least one star" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is rated. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong, such as that nothing is picked. It is read out. |
| `value` | `number \| null` |  | How many stars it has, or null, when you keep it yourself. |
| `defaultValue` | `number \| null` | `null` | How many at the start. |
| `onValueChange` | `(stars: number) => void` |  | Runs when another one is picked. |
| `max` | `number` | `5` | How many stars there are. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `readOnly` | `boolean` | `false` | Only shows it. |
| `name` | `string` |  | The name of the value in a form. |
| `required` | `boolean` |  | Has the form ask for an answer. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `labelFor` | `(stars: number, max: number) => string` | `(stars, of) => `${stars} of ${of} stars`` | Says one of them, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: One star less or more
- `Tab`: Go on

[Back to the docs](README.md)
