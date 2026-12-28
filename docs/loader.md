# Loader

Dots, bars and lines for a short wait.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/loader-dark.png"><img src="../.github/media/loader-light.png" alt="Loader" width="560"></picture>

- Three dots, a short bar, or a square of dots
- Blue while something runs, or your accent
- Says what is loading, on the page or only to a screen reader
- Stands still for people who asked for less motion

## When to use it

- **Use it when:** A small part of the page waits for something.
- **Use something else when:** A button is busy. Button has a ring of its own. For a whole page use Skeleton.

## Usage

```tsx
import { Loader } from "kazi-ui";

export function Example() {
  return (
    <Loader>Looking for boats</Loader>
  );
}
```

## Examples

### Three of them

The words are up to you. Without them, a screen reader still hears it.

```tsx
<Loader />
<Loader variant="bar" />
<Loader variant="grid" size="large" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"dots" \| "bar" \| "grid"` | `"dots"` | Three dots, a short bar, or nine small dots in a square. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `label` | `string` | `"Loading"` | What a screen reader says, when no words show beside it. |
| `children` | `ReactNode` |  | Words beside it, such as what is loading. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
