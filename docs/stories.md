# Stories

A set of images shown one after another, with a line for each.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/stories-dark.png"><img src="../.github/media/stories-light.png" alt="Stories" width="560"></picture>

- A line for each, that fills while it shows
- Forward, back and pause
- Nothing moves until someone presses play
- Pictures, or elements of your own

## When to use it

- **Use it when:** A few pictures tell something in order.
- **Use something else when:** People look for one of many. Use Gallery.

## Usage

```tsx
import { Stories } from "kazi-ui";

export function Example() {
  return (
    <Stories
      label="A day on the bay"
      stories={[
        {
          title: "The first boat",
          detail: "It leaves at 05:40, with the mail.",
          image: "/photos/pier.jpg",
        },
        { title: "Fog until ten", image: "/photos/fog.jpg" },
        {
          title: "The last one home",
          detail: "Coffee is free after nine.",
          image: "/photos/dusk.jpg",
        },
      ]}
    />
  );
}
```

## Examples

### Wide

Any shape, and as long as you want.

```tsx
<Stories
  label="Lines"
  ratio="4 / 3"
  seconds={3}
  stories={[
    { title: "Bay line", image: "/photos/ferry.jpg" },
    { title: "Coast line", image: "/photos/pier.jpg" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `stories` | `readonly Story[]` | `[]` | The pictures, with the words on each. |
| `label` | `string` | `"Stories"` | What they are about, for screen readers. |
| `value` | `number` |  | The one that shows, from 0, when you keep that yourself. |
| `defaultValue` | `number` | `0` | The one it starts with, counted from 0. |
| `onValueChange` | `(story: number) => void` |  | Called with the one that is shown, counted from 0. |
| `onEnd` | `() => void` |  | Runs when the last one is over. |
| `ratio` | `string` | `"9 / 16"` | Their shape, such as `9 / 16`. |
| `seconds` | `number` | `5` | How long each one shows, in seconds, when it does not say so itself. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Left, Right`: Go to the one before or after
- `Space`: Presses the button that has focus

[Back to the docs](README.md)
