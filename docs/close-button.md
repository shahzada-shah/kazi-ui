# Close Button

An X button for dialogs, banners and tags.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/close-button-dark.png"><img src="../.github/media/close-button-light.png" alt="Close Button" width="560"></picture>

- Soft, outline, quiet and solid, and glass for photos
- Three sizes, with a larger area for a finger
- A quarter turn under the pointer, which can be turned off

## When to use it

- **Use it when:** Something sits on top and can be put away: a dialog, a message, a photo, a tag. Put it where the eye expects it, in the top corner or at the end of the line.
- **Use something else when:** Closing means a choice, such as leaving a payment. Use buttons that say what happens.

## Usage

```tsx
"use client";

import { CloseButton } from "kazi-ui";

export function Example() {
  return (
    <CloseButton label="Close the dialog" onClose={close} />
  );
}
```

## Examples

### In a corner

Place it with your own classes.

```tsx
<div className="relative rounded-2xl border border-line p-5">
  <CloseButton
    label="Close the dialog"
    className="absolute top-3.5 right-3.5"
  />
  …
</div>
```

### On a tag

Say what it removes. Three buttons that are all called Close are no help to someone who cannot see them.

```tsx
<CloseButton
  size="small"
  variant="quiet"
  label={`Remove ${name}`}
  onClose={() => remove(name)}
/>
```

### On a photo

Glass is dark in both themes, since the photo does not change either.

```tsx
<CloseButton
  variant="glass"
  label="Close the photo"
  className="absolute top-3 right-3"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"soft" \| "outline" \| "quiet" \| "solid" \| "glass"` | `"soft"` | What is behind the cross. Glass is for a photo or a video, and looks the same in light and dark. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 24, 32 or 40 pixels. On a phone it takes a press a little outside its edge too. |
| `label` | `string` | `"Close"` | What it closes, for screen readers. |
| `turn` | `boolean` | `true` | The cross makes a quarter turn under the pointer. |
| `onClose` | `() => void` |  | Runs when it is pressed. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space`: Close

[Back to the docs](README.md)
