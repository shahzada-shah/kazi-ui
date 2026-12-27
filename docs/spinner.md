# Spinner

A small ring for a wait of unknown length.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/spinner-dark.png"><img src="../.github/media/spinner-light.png" alt="Spinner" width="560"></picture>

- The same ring a busy Button has
- Three sizes
- Words beside it, or only for screen readers
- Turns slowly for people who prefer less motion

## When to use it

- **Use it when:** Something small loads for a second or two, and there is no shape to show yet.
- **Use something else when:** It was started by a button. Give that Button busy. For a page or a list use Skeleton, and for longer work use Progress.

## Usage

```tsx
import { Spinner } from "kazi-ui";

export function Example() {
  return (
    <Spinner>Looking for updates</Spinner>
  );
}
```

## Examples

### Sizes

Without words, a label says what it is waiting for.

```tsx
<Spinner size="small" label="Loading the preview" />
<Spinner label="Loading the preview" />
<Spinner size="large" label="Loading the preview" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 16, 20 or 28 pixels. |
| `label` | `string` | `"Loading"` | What a screen reader says, when no words show beside it. |
| `children` | `ReactNode` |  | Words beside it, such as what is loading. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
