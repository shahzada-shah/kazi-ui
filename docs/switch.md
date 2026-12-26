# Switch

Turn something on or off, right away.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/switch-dark.png"><img src="../.github/media/switch-light.png" alt="Switch" width="560"></picture>

- A knob that stretches under a press, slides, or jumps
- Before or after the words, on its own or as a card
- Shows that it is saving
- An icon for each side
- Light and dark, corners, motion and an accent, like every component

## When to use it

- **Use it when:** Something is on or off, and changes at once: notifications, dark mode, sharing.
- **Use something else when:** It only counts once a form is sent. Use Checkbox.

## Usage

```tsx
"use client";

import { Switch } from "kazi-ui";

export function Example() {
  return (
    <Switch label="Notifications" defaultChecked onCheckedChange={setNotify} />
  );
}
```

## Examples

### A list of settings

With side set to end, the words lead and the switches line up.

```tsx
<div className="grid divide-y divide-line *:py-3">
  <Switch side="end" label="Notifications" hint="On this device" defaultChecked />
  <Switch side="end" label="Sounds" />
</div>
```

### While it saves

It goes over at once and takes no second press until busy is off again.

```tsx
<Switch
  variant="card"
  side="end"
  label="Share this board"
  checked={shared}
  busy={saving}
  onCheckedChange={share}
/>
```

### With a sign

One while it is off, and one while it is on.

```tsx
<Switch label="Dark mode" icon={<SunIcon weight="bold" />} iconOn={<MoonIcon weight="bold" />} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` |  | Whether it is on. |
| `defaultChecked` | `boolean` | `false` | Whether it is on at the start, when you do not keep it yourself. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Runs on every change. |
| `side` | `"start" \| "end"` | `"start"` | Which side of the words it is on. At the end is for a list of settings. |
| `icon` | `ReactNode` |  | A small icon in the knob while it is off. |
| `iconOn` | `ReactNode` |  | A small icon in the knob while it is on. |
| `busy` | `boolean` | `false` | Shows that the change is being saved. It takes no press until then. |
| `knobMotion` | `"stretch" \| "slide" \| "none"` | `"stretch"` | How the knob moves: it stretches under a press and springs over, slides, or jumps. |
| `knobSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `label` | `ReactNode` |  | The words beside it. A press on them counts too. Without them, give it an `aria-label`. |
| `hint` | `ReactNode` |  | A quieter line under the words. |
| `error` | `ReactNode` |  | What is wrong. It takes the place of the hint, and is read out. |
| `variant` | `"plain" \| "card"` | `"plain"` | On its own, or as a card that can be pressed anywhere. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Space`: Turn it on or off

[Back to the docs](README.md)
