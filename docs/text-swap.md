# Text Swap

Swaps one piece of text for another without moving the layout.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/text-swap-dark.png"><img src="../.github/media/text-swap-light.png" alt="Text Swap" width="560"></picture>

- The old words go up as the new ones come in, or the other way
- Room for the longest, when you say what it may be
- Room for more than one line
- Any heading, a price or a status
- Can say the new words to screen readers
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** A title, a price or a status changes while people look at it.
- **Use something else when:** It is only a number. Use Animated Number. For words that change by themselves, let people read in peace.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Switch, TextSwap } from "kazi-ui";

export function Fare() {
  const [year, setYear] = useState(false);
  return (
    <div className="grid justify-items-start gap-4">
      <Switch
        label="Pay by the year"
        checked={year}
        onCheckedChange={setYear}
      />
      <p className="text-2xl font-semibold tracking-tight">
        <TextSwap announces among={["$9 a month", "$90 a year"]}>
          {year ? "$90 a year" : "$9 a month"}
        </TextSwap>
      </p>
    </div>
  );
}
```

## Examples

### A status

With value, it can hold more than words.

```tsx
<TextSwap value={state} direction={late ? "down" : "up"}>
  <Badge tone={late ? "warning" : "success"}>
    {late ? "20 minutes late" : "On time"}
  </Badge>
</TextSwap>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What it says now. When it changes, the old words go and the new ones come. |
| `value` | `string \| number` |  | Tells one from the next, when what is in it is more than words. |
| `as` | `"span" \| "p" \| "h1" \| "h2" \| "h3" \| "h4" \| "div"` | `"span"` | What it is on the page. |
| `among` | `readonly ReactNode[]` |  | Everything it may say. It then has room for the longest, so nothing beside it moves. |
| `lines` | `number` | `1` | How many lines it has room for. |
| `direction` | `"up" \| "down"` | `"up"` | The way the words go: up for the next one, and down for the one before. |
| `announces` | `boolean` | `false` | Says each new one to screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
