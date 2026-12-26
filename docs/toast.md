# Toast

A short message that comes, says what happened, and goes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/toast-dark.png"><img src="../.github/media/toast-light.png" alt="Toast" width="560"></picture>

- Call it from anywhere, with one Toaster in your app
- A pile that opens under the pointer, or a plain list
- Four kinds of news, each with a sign that draws itself
- Waits while someone is on it, and can be swiped away
- Changes in place, for something that takes a while
- Light and dark, corners, motion and an accent, like every component

## When to use it

- **Use it when:** Something happened that people should know but need not act on: it was saved, it was sent, the connection is back.
- **Use something else when:** They have to decide something. Use Dialog. An error in a field belongs beside the field.

## Usage

```tsx
"use client";

import { Button, toast, Toaster } from "kazi-ui";

export function Example() {
  return (
    <>
      <Button onClick={() => toast("Saved", { tone: "success" })}>Save</Button>
      <Toaster />
    </>
  );
}
```

## Examples

### Good and bad news

Bad news is read out at once. The rest waits for a pause.

```tsx
toast("Booked for the 14th", { tone: "success" });
toast("The card was turned down", { tone: "danger", detail: "Nothing was charged." });
```

### Something to do

One button at most, for something that can also be done elsewhere, since the message goes away.

```tsx
toast("Moved to the archive", { action: { label: "Open", onPress: open } });
```

### Changes in place

It gives back a name. Use it again and the same message changes.

```tsx
const id = toast("Sending", { busy: true });
await send();
toast("Sent", { id, tone: "success" });
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `place` | `"top-start" \| "top" \| "top-end" \| "bottom-start" \| "bottom" \| "bottom-end"` | `"bottom-end"` | Where they come in. On a phone they take the full width. |
| `max` | `number` | `3` | How many show at once. The rest wait behind them. |
| `pile` | `boolean` | `true` | Puts them on a pile that opens under the pointer. Turn it off to have them under each other. |
| `seconds` | `number` | `5` | How many seconds a message stays, if it does not say so itself. One with a button stays three more. |
| `enterMotion` | `"slide" \| "fade" \| "none"` | `"slide"` | How a message comes in: from the edge, as a fade, or at once. |
| `label` | `string` | `"Messages"` | What this part of the page is called, for screen readers. |
| `closeLabel` | `string` | `"Close"` | What the cross is called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: Go to the messages, which also opens the pile
- `Esc`: Close the one the keyboard is on

[Back to the docs](README.md)
