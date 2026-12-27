# Code Diff

Two versions of a file with added and removed lines marked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/code-diff-dark.png"><img src="../.github/media/code-diff-light.png" alt="Code Diff" width="560"></picture>

- Old and new under each other, or side by side
- Under each other by itself where there is no room
- Lines that did not change are folded away, and open with a press
- A plus or a minus beside each change, never only a color
- Screen readers hear what was added and removed

## When to use it

- **Use it when:** People check a change before they accept it.
- **Use something else when:** You only show code. Use Code Block.

## Usage

```tsx
"use client";

import { CodeDiff } from "kazi-ui";

<CodeDiff
  file="piers.ts"
  before={
    'export const piers = ["north", "west"];\n\nexport function next(boats: Boat[]) {\n  return boats[0];\n}'
  }
  after={
    'export const piers = ["north", "west", "south"];\n\nexport function next(boats: Boat[], pier: string) {\n  return boats.find((boat) => boat.pier === pier);\n}'
  }
/>
```

## Examples

### Side by side

On a phone the two are under each other.

```tsx
<CodeDiff
  view="split"
  file="prices.json"
  before={'{\n  "short": 4,\n  "long": 9\n}'}
  after={'{\n  "short": 4,\n  "long": 10,\n  "day": 24\n}'}
/>
```

### Nothing changed

It says so.

```tsx
<CodeDiff file="hours.txt" before="7:40 to 21:10" after="7:40 to 21:10" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `before` | `string` | `""` | The text as it was. |
| `after` | `string` | `""` | The text as it is. |
| `file` | `string` |  | The name of the file, over it. |
| `view` | `"unified" \| "split"` | `"unified"` | Old and new under each other, or side by side. Where there is no room they are always under each other. |
| `context` | `number` | `3` | How many lines that did not change show around a change. The rest open with a press. |
| `wrap` | `boolean` | `false` | Breaks long lines, in place of scrolling to their end. |
| `hideCopy` | `boolean` | `false` | Leaves out the button that copies the new text. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `maxHeight` | `string` |  | The most it is high, such as `20rem`. It scrolls after that. |
| `sameLabel` | `string` | `"Nothing changed"` | What it says when both are the same. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

## Keyboard

- `Tab`: To the lines, and to what is folded
- `Arrow keys`: Scroll the lines

[Back to the docs](README.md)
