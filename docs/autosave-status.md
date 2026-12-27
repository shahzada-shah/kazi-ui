# Autosave Status

Says "Saving", "Saved" or "Not saved" next to a document.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/autosave-status-dark.png"><img src="../.github/media/autosave-status-light.png" alt="Autosave Status" width="560"></picture>

- Saved, saving, not saved yet, and could not save
- Try again when it failed
- Says when it was saved last
- Screen readers hear it politely, and at once when it failed

## When to use it

- **Use it when:** Your app saves by itself while people write.
- **Use something else when:** People press Save. Use a Button that says it is done.

## Usage

```tsx
import { AutosaveStatus } from "kazi-ui";

export function Example() {
  return (
    <AutosaveStatus state="saved" />
  );
}
```

## Examples

### Each state

A sign and words, never only a color.

```tsx
<AutosaveStatus state="unsaved" />
<AutosaveStatus state="saving" />
<AutosaveStatus state="saved" savedAt="2026-12-20T18:12:00Z" />
<AutosaveStatus state="error" onRetry={() => console.log("Again")} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `state` | `"saved" \| "saving" \| "unsaved" \| "error"` | `"saved"` | How it stands. |
| `savedAt` | `Date \| string \| number` |  | When it was saved last: a date, a text or milliseconds. |
| `onRetry` | `() => void` |  | Runs when someone wants to try again after it failed. |
| `size` | `"small" \| "medium"` | `"medium"` | How large it is. |
| `labels` | `Partial<Record<SaveState \| "retry", string>>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
