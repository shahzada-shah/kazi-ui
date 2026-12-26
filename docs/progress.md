# Progress

How far it is, as a bar, in steps or as a ring.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/progress-dark.png"><img src="../.github/media/progress-light.png" alt="Progress" width="560"></picture>

- A bar, a bar in steps, or a ring
- A number that rolls along, as a percentage or a count
- Moves by itself while nobody knows how long
- Done and failed, with a sign that draws itself
- Light and dark, corners, motion and an accent, like every component

## When to use it

- **Use it when:** Something takes more than a few seconds and you know how far it is, or how many steps there are.
- **Use something else when:** It is over in a second or two. A Button that says it is busy is enough. To say what an agent is doing, use Thinking Orbs.

## Usage

```tsx
import { Progress } from "kazi-ui";

export function Example() {
  return (
    <Progress label="Uploading" value={0.64} />
  );
}
```

## Examples

### Nobody knows

Leave the value out until there is one.

```tsx
<Progress label="Looking for boats" />
```

### Steps

Set max to how many there are, and show the count.

```tsx
<Progress label="Your boat" steps={4} max={4} value={2} shows="count" fillMotion="spring" />
```

### A ring

The large one holds a number. The small one goes beside a line of text.

```tsx
<Progress variant="ring" size="large" aria-label="Storage" value={0.72} />
<Progress variant="ring" size="small" aria-label="Crew" value={0.4} />
```

### How it went

Say in the hint what happened and what to do.

```tsx
<Progress label="Films" value={0.58} state="failed" hint="The connection broke at 7 of 12" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | How far it is, up to `max`. Leave it out while nobody knows, and it moves along by itself. |
| `max` | `number` | `1` | What counts as done. Left out, it is 1, so half is 0.5. |
| `label` | `string` |  | What is being done. |
| `hint` | `ReactNode` |  | A quieter line under it, such as the file it is at. |
| `shows` | `"percent" \| "count" \| "none"` | `"percent"` | What it says at the end: the percentage, a count such as 3 of 12, or nothing. |
| `variant` | `"bar" \| "ring"` | `"bar"` | A bar, or a ring with the number in it. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How thick the bar is, or how large the ring. |
| `steps` | `number` |  | Cuts the bar into this many steps. |
| `state` | `"running" \| "done" \| "failed"` | `"running"` | What went well or not. The bar takes its color, and a check or a cross comes with it. |
| `fillMotion` | `"glide" \| "spring" \| "none"` | `"glide"` | How it moves on: it glides, springs a little, or jumps. |
| `fillSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"slow"` | How fast it does, by name or in milliseconds up to 800. |
| `locale` | `string` | `"en-US"` | The language of its numbers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
