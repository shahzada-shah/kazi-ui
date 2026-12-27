# Slide to Confirm

A slider that has to reach the end before anything happens.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/slide-to-confirm-dark.png"><img src="../.github/media/slide-to-confirm-light.png" alt="Slide to Confirm" width="560"></picture>

- The handle goes back when it is let go too soon
- Enter on the handle does the same
- A button for people who cannot slide
- Waits for your answer, and goes back when it fails
- Three sizes, and a red one for what removes

## When to use it

- **Use it when:** A press by mistake would cost something, mostly on a phone.
- **Use something else when:** People do it many times a day. Use Button, and let them undo it.

## Usage

```tsx
"use client";

import { SlideToConfirm } from "kazi-ui";

export function Example() {
  return (
    <SlideToConfirm
      label="Slide to pay"
      doneLabel="Paid"
      onConfirm={() => new Promise((done) => setTimeout(done, 1200))}
    />
  );
}
```

## Examples

### For what removes

Red says that something goes away.

```tsx
<SlideToConfirm
  danger
  size="small"
  label="Slide to cancel the trip"
  doneLabel="Cancelled"
/>
```

### Not yet

Dimmed until it can be used.

```tsx
<SlideToConfirm disabled label="Pick a seat first" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Slide to confirm"` | What a slide to the end does. |
| `doneLabel` | `string` | `"Confirmed"` | What it says once it is done. |
| `fallbackLabel` | `string` | `"Confirm without sliding"` | The button for people who cannot slide. It shows after a press that did not slide, and to the keyboard. |
| `onConfirm` | `() => void \| Promise<unknown>` |  | Runs at the end. Give back a promise, and it waits for that. When it fails, the handle goes back. |
| `icon` | `ReactNode` |  | Shown on the handle. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `danger` | `boolean` | `false` | For something that removes or stops. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Confirms, while the handle has the focus

[Back to the docs](README.md)
