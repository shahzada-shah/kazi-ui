# Tag Input

A field that turns words into tags.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tag-input-dark.png"><img src="../.github/media/tag-input-light.png" alt="Tag Input" width="560"></picture>

- Enter or a comma adds one, Backspace takes the last away
- A paste with commas or lines becomes several
- A most, a check of your own, and no doubles
- Goes along in a form, once for each

## When to use it

- **Use it when:** People add several short things in their own words: topics, stops, names.
- **Use something else when:** They choose from a fixed list. Use Dropdown, which picks several too.

## Usage

```tsx
import { TagInput } from "kazi-ui";

export function Example() {
  return (
    <TagInput
      label="Stops on the way"
      defaultValue={["North pier", "Old town"]}
      max={5}
    />
  );
}
```

## Examples

### With a check

It says what is wrong with a new one.

```tsx
<TagInput
  label="Send the ticket to"
  defaultValue={["noor@example.com"]}
  placeholder="An address, then Enter"
  check={(tag) =>
    tag.includes("@") ? undefined : "That is not an email address."
  }
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `value` | `string[]` |  | The tags, when you keep them yourself. |
| `defaultValue` | `string[]` | `[]` | The tags at the start. |
| `onValueChange` | `(value: string[]) => void` |  | Runs when one is added or taken away. |
| `max` | `number` |  | The most there can be. |
| `check` | `(tag: string) => string \| undefined` |  | Says what is wrong with a new one, or nothing when it is fine. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Enter, Comma`: Adds what is typed
- `Backspace`: Takes the last one away, in an empty field

[Back to the docs](README.md)
