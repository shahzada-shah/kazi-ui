# Audio Player

Plays a sound file, with a line to seek along.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/audio-player-dark.png"><img src="../.github/media/audio-player-light.png" alt="Audio Player" width="560"></picture>

- Play, pause, and a line to seek along
- The time gone and the time in all
- A name, a second line and a small picture
- Says so when a sound does not load

## When to use it

- **Use it when:** People listen to something here.
- **Use something else when:** It is a film. Use Video.

## Usage

```tsx
import { AudioPlayer } from "kazi-ui";

export function Example() {
  return (
    <AudioPlayer
      src="/sounds/harbor.m4a"
      title="Bells on the bay"
      detail="North pier"
      image="/photos/pier.jpg"
    />
  );
}
```

## Examples

### Without a card

It fits in a list or a message.

```tsx
<AudioPlayer
  variant="plain"
  src="/sounds/harbor.m4a"
  title="Bells on the bay"
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the sound. |
| `title` | `string` | `"Sound"` | What it is called. |
| `detail` | `ReactNode` |  | Who it is by, or where it is from. |
| `image` | `ReactNode` |  | A small picture: its address, or an element of your own. |
| `seconds` | `number` | `0` | How long it is, in seconds, for a sound that does not say so itself, such as a recording. |
| `variant` | `"card" \| "plain"` | `"card"` | A card, or only the player. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<audio>` does.

## Keyboard

- `Space`: Plays or pauses it
- `Left, Right`: Go back or on, while the line has focus

[Back to the docs](README.md)
