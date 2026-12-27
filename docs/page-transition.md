# Page Transition

Animates between one view and the next.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/page-transition-dark.png"><img src="../.github/media/page-transition-light.png" alt="Page Transition" width="560"></picture>

- Fades, or slides up a little
- Tell it the name of the view, and it does the rest
- The old one cannot be pressed while it goes
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** A part of the page changes to something else.
- **Use something else when:** Only a word or a number changes. Use Animated Number.

## Usage

```tsx
"use client";

import { useState } from "react";
import { PageTransition, ToggleButtonGroup } from "kazi-ui";

export function Departures() {
  const [view, setView] = useState("Map");
  return (
    <div className="grid justify-items-start gap-4">
      <ToggleButtonGroup
        label="View"
        items={["Map", "Times"]}
        value={view}
        onValueChange={(next) => setView(next ?? view)}
      />
      <PageTransition view={view} effect="slide">
        <p>
          {view === "Map"
            ? "Six boats are on the bay."
            : "The next one leaves at 09:20."}
        </p>
      </PageTransition>
    </div>
  );
}
```

## Examples

### One view

It starts without moving. Only a change moves.

```tsx
<PageTransition view="start">
  <p className="text-sm">The first view is just there.</p>
</PageTransition>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `view` | `string` | `""` | What shows, by a name of your own. When it changes, the new one comes in. |
| `children` | `ReactNode` |  | What stands in it now. |
| `effect` | `"fade" \| "slide"` | `"fade"` | How the new one comes in. |
| `speed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast, by name or in milliseconds. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
