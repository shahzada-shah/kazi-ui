# Toggle Button

A button that stays pressed until it is pressed again.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/toggle-button-dark.png"><img src="../.github/media/toggle-button-light.png" alt="Toggle Button" width="560"></picture>

- On and off, with a second icon and second words
- A count that goes along and rolls
- Three styles, two ways to stand out, three sizes
- Mixed, for when only some of a selection has it

## When to use it

- **Use it when:** One thing is on or off, and it takes effect at once: like, follow, mute, pin.
- **Use something else when:** It is a setting in a list or a form. A switch or a check box reads better there. If people pick one of several, use Toggle Button Group.

## Usage

```tsx
"use client";

import { ToggleButton } from "kazi-ui";
import { HeartIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ToggleButton
      label="Like"
      icon={<HeartIcon />}
      iconOn={<HeartIcon variant="solid" />}
      onPressedChange={(liked) => console.log(liked)}
    />
  );
}
```

## Examples

### Words that change

It is as wide as the longer of the two, so nothing moves.

```tsx
<ToggleButton label="Follow" labelOn="Following" variant="outline" />
```

### With a count

The number goes up and down with this person. Keep pressed yourself, and the number is yours too.

```tsx
<ToggleButton
  label="Star"
  icon={<StarIcon />}
  iconOn={<StarIcon variant="solid" />}
  count={104}
/>
```

### Some of it

For a selection where only a part is on. The next press turns on all of it.

```tsx
const [shared, setShared] = useState<boolean | "mixed">("mixed");

<ToggleButton label="Shared" pressed={shared} onPressedChange={setShared} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What it says. Without it, it is a round button: give it an `aria-label`. |
| `labelOn` | `string` |  | What it says while it is on, such as Following. It keeps room for both. |
| `icon` | `ReactNode` |  | Shown before the text. |
| `iconOn` | `ReactNode` |  | The icon while it is on, such as a filled heart. |
| `count` | `number` |  | A number after the text. It goes up and down by one with this person, unless you keep the state yourself. |
| `pressed` | `boolean \| "mixed"` |  | Whether it is on. Mixed is for a selection where only some of it is. |
| `defaultPressed` | `boolean` | `false` | Whether it is on at the start, when you do not keep the state yourself. |
| `onPressedChange` | `(pressed: boolean) => void` |  | Runs on every change. |
| `fill` | `"soft" \| "solid"` | `"soft"` | How it stands out while it is on. |
| `iconMotion` | `"fill" \| "pop" \| "none"` | `"fill"` | How the second icon comes in: it fills the first from its middle, or pops. |
| `iconSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"soft"` | How much it stands out. Use one solid button in a view. In a group, the group decides. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. Each is as tall as a dropdown of that size. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space`: Turn it on or off

[Back to the docs](README.md)
