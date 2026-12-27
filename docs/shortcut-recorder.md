# Shortcut Recorder

Records the keys someone presses as a shortcut.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/shortcut-recorder-dark.png"><img src="../.github/media/shortcut-recorder-light.png" alt="Shortcut Recorder" width="560"></picture>

- Shows the keys as caps while they are pressed
- Signs on a Mac, and words on other computers
- Buttons to take the keys away or bring the first ones back
- Says what was recorded to screen readers
- Tab still leaves it, so nobody is stuck

## When to use it

- **Use it when:** People choose their own keys for something.
- **Use something else when:** You only show which keys there are. Use Kbd.

## Usage

```tsx
import { ShortcutRecorder } from "kazi-ui";

export function Example() {
  return (
    <ShortcutRecorder label="Search trips" defaultValue="Meta+Shift+K" />
  );
}
```

## Examples

### Nothing yet

With a line of help.

```tsx
<ShortcutRecorder
  label="Show the map"
  hint="Press it, then the keys you want."
  className="max-w-xs"
/>
```

### One key is enough

For a game, or a list that has no field.

```tsx
<ShortcutRecorder
  label="Next trip"
  allowPlain
  defaultValue="J"
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Shortcut"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `string \| null` |  | The keys, such as `Meta+Shift+K`, when you keep them yourself. |
| `defaultValue` | `string \| null` | `null` | The keys at the start. A small button brings them back. |
| `onValueChange` | `(value: string \| null) => void` |  | Called with the new keys, or with nothing when they were taken away. |
| `allowPlain` | `boolean` | `false` | Also takes a key on its own, without Command, Control or Option. |
| `placeholder` | `string` | `"Press to set"` | What it says while nothing is set. |
| `recordingLabel` | `string` | `"Press the keys"` | What it says while it waits for keys. |
| `name` | `string` |  | The name of the value in a form. |
| `labels` | `{ clear?: string; reset?: string }` |  | What the small buttons are called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Start to record
- `Esc`: Stop, and keep what was there
- `Backspace`: Take the keys away
- `Tab`: Go on to the next field

[Back to the docs](README.md)
