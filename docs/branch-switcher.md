# Branch Switcher

Steps through the versions of an answer, as in "2 of 3".

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/branch-switcher-dark.png"><img src="../.github/media/branch-switcher-light.png" alt="Branch Switcher" width="560"></picture>

- Back and forth, with the number of the one that shows
- The arrow keys do the same, and Home and End go to the first and the last
- Nothing shows while there is only one version
- At an end the button stays, so the keyboard keeps its place
- Screen readers hear where they are

## When to use it

- **Use it when:** People change a message, or ask for another answer, and may want the old one back.
- **Use something else when:** It goes through pages. Use Pagination.

## Usage

```tsx
"use client";

import { BranchSwitcher } from "kazi-ui";

export function Example() {
  return (
    <BranchSwitcher label="Answer" count={3} onValueChange={(answer) => console.log(answer)} />
  );
}
```

## Examples

### Under a message

The answer changes with it.

```tsx
const [version, setVersion] = useState(1);

<ChatBubble name="Scout">{answers[version - 1]}</ChatBubble>
<BranchSwitcher
  label="Answer"
  count={answers.length}
  value={version}
  onValueChange={setVersion}
/>
```

### Three sizes

Small fits under a message.

```tsx
<BranchSwitcher count={2} />
<BranchSwitcher count={5} defaultValue={2} size="medium" />
<BranchSwitcher count={12} size="large" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `count` | `number` | `1` | How many versions there are. With fewer than two it is not there. |
| `value` | `number` |  | The one that shows, from 1, when you keep it yourself. |
| `defaultValue` | `number` | `count` | The one that shows at the start. Left out, it is the newest. |
| `onValueChange` | `(version: number) => void` |  | Runs when another one shows. |
| `label` | `string` | `"Version"` | What there is more than one of, for screen readers. |
| `labels` | `{ before?: string; next?: string }` |  | What the buttons are called. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large it is. |
| `disabled` | `boolean` | `false` | Off, such as while a new version is written. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: The version before, the next one
- `Home  End`: The first, the last

[Back to the docs](README.md)
