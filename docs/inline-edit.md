# Inline Edit

Text that turns into a field when it is clicked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/inline-edit-dark.png"><img src="../.github/media/inline-edit-light.png" alt="Inline Edit" width="560"></picture>

- Enter or leaving the field saves, Escape brings the old words back
- Says when it was saved, for screen readers
- Checks the new words, and says what is wrong
- Three sizes, up to a title
- Goes along in a form

## When to use it

- **Use it when:** People change one thing at a time, right where they read it: a name, a title.
- **Use something else when:** Several things change together. Use Input in a form.

## Usage

```tsx
import { InlineEdit } from "kazi-ui";

export function Example() {
  return (
    <InlineEdit
      size="large"
      label="Name of the trip"
      defaultValue="Weekend on the island"
    />
  );
}
```

## Examples

### With a check

It stays open until the words are fine.

```tsx
<InlineEdit
  label="Name of the boat"
  defaultValue="Tern"
  check={(value) => (value ? undefined : "A boat needs a name.")}
/>
```

### Nothing yet

It says what could be here.

```tsx
<InlineEdit label="Note" placeholder="Add a note" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Text"` | What it is, for screen readers, such as "Name of the project". |
| `value` | `string` |  | The words, when you keep them yourself. |
| `defaultValue` | `string` | `""` | The words at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs with the new words once they are saved. |
| `placeholder` | `string` | `"Add some words"` | What it says while it is empty. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `check` | `(value: string) => string \| undefined` |  | Says what is wrong with new words, or nothing when they are fine. |
| `savedLabel` | `string` | `"Saved"` | What a screen reader says after it is saved. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `name` | `string` |  | The name of the value in a form. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Starts, and saves
- `Escape`: Leaves it as it was

[Back to the docs](README.md)
