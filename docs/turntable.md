# Turntable

A record that turns while something plays, with an arm to move.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/turntable-dark.png"><img src="../.github/media/turntable-light.png" alt="Turntable" width="560"></picture>

- The arm goes in as the music goes on
- Drag the arm, or use the arrow keys, to play from another place
- Paused, the record stays as it is turned
- Turns 33 or 45 times a minute, and not at all for people who ask for less movement

## When to use it

- **Use it when:** One song or episode has the page to itself.
- **Use something else when:** It is a small part of a page. Use an Audio Player.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Turntable } from "kazi-ui";

export function Example() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(64);

  return (
    <Turntable
      title="Night boats"
      artist="The Harbor Band"
      image="/photos/dusk.jpg"
      duration={228}
      time={time}
      onSeek={setTime}
      playing={playing}
      onPlayingChange={setPlaying}
    />
  );
}
```

## Examples

### Small, at 45

Without a way to play it, it only shows what plays.

```tsx
<Turntable
  size={120}
  speed={45}
  playing
  title="Low water"
  duration={180}
  time={90}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `"Nothing plays"` | What plays. |
| `artist` | `ReactNode` |  | Who made it. |
| `image` | `string` |  | The picture in the middle of the record. |
| `playing` | `boolean` | `false` | Whether it plays. |
| `onPlayingChange` | `(playing: boolean) => void` |  | Runs when someone presses play or pause. |
| `time` | `number` | `0` | How far it is, in seconds. |
| `duration` | `number` | `0` | How long it is, in seconds. |
| `onSeek` | `(time: number) => void` |  | Runs when someone moves the arm, with the seconds it comes down at. |
| `speed` | `33 \| 45` | `33` | How fast it turns: 33 or 45 times a minute. |
| `size` | `number` | `220` | How large the record is, in pixels. |
| `labels` | `{ play?: string; pause?: string; arm?: string }` |  | What the parts are called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Five seconds back or on
- `Page Up Page Down`: Half a minute
- `Home End`: To the start or the end

[Back to the docs](README.md)
