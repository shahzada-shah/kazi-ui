# Presence

Fade, Slide and Zoom, for things that come and go.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/presence-dark.png"><img src="../.github/media/presence-light.png" alt="Presence" width="560"></picture>

- Fade, slide in from any side, or zoom in
- Leaves the page once it has gone, or stays out of sight
- A change of mind midway turns around from there
- Cannot be pressed or reached while it goes
- The same pace as every component, or your own
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** Something of your own shows up and goes away: a hint, a bar, a panel.
- **Use something else when:** One view takes the place of another. Use Page Transition. For something over the page, use Dialog or Popover.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Alert, Button, Slide } from "kazi-ui";

export function Hint() {
  const [open, setOpen] = useState(true);
  return (
    <div className="grid min-h-28 content-start justify-items-start gap-4">
      <Button variant="soft" onClick={() => setOpen(!open)}>
        {open ? "Hide the hint" : "Show the hint"}
      </Button>
      <Slide open={open}>
        <Alert title="The last boat leaves at midnight" />
      </Slide>
    </div>
  );
}
```

## Examples

### Fade, Slide and Zoom

All three take the same options.

```tsx
<Fade open={open}>
  <Badge>Fade</Badge>
</Fade>
<Slide open={open} from="start">
  <Badge>Slide</Badge>
</Slide>
<Zoom open={open}>
  <Badge>Zoom</Badge>
</Zoom>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | `true` | Whether it is there. It leaves the page once it has gone. |
| `children` | `ReactNode` |  | What comes and goes. |
| `speed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast, by name or in milliseconds. It leaves a little faster than it comes. |
| `appears` | `boolean` | `false` | Also comes in the first time, when the page opens. |
| `keeps` | `boolean` | `false` | Stays on the page while it is gone, out of sight, so what was typed in it is kept. |
| `onGone` | `() => void` |  | Runs once it has gone. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

### Slide

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `from` | `"top" \| "bottom" \| "start" \| "end"` | `"bottom"` | The side it comes from, and goes back to. |

It also takes these, as above: `open`, `children`, `speed`, `appears`, `keeps`, `onGone`, `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<div>` does.

### Zoom

It takes these, as above: `open`, `children`, `speed`, `appears`, `keeps`, `onGone`, `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<div>` does.

[Back to the docs](README.md)
