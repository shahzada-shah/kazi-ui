# Stat

One number with its label and how it changed.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/stat-dark.png"><img src="../.github/media/stat-light.png" alt="Stat" width="560"></picture>

- A large number with its name and unit
- The change in words, with an arrow from its sign
- Good and bad news, only when you say which it is
- Three sizes, on the page or on a card

## When to use it

- **Use it when:** People want one number at a glance.
- **Use something else when:** They want to compare many. Use Table or Chart.

## Usage

```tsx
import { Stat } from "kazi-ui";

export function Example() {
  return (
    <Stat
      label="Passengers today"
      value="1,284"
      change="+12%"
      good
      since="since yesterday"
    />
  );
}
```

## Examples

### Side by side

Say whether it is good news with `good`. Fewer delays are.

```tsx
<div className="grid w-full gap-4 sm:grid-cols-3">
  <Stat
    variant="card"
    size="small"
    label="On time"
    value="96%"
    change="+3%"
    since="since May"
    good
  />
  <Stat
    variant="card"
    size="small"
    label="Delays"
    value="4"
    change="−7"
    since="since May"
    good
  />
  <Stat
    variant="card"
    size="small"
    label="Late by"
    value="12"
    unit="min"
    change="+5 min"
    since="since May"
    good={false}
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` | `"Total"` | What is counted. |
| `value` | `ReactNode` | `"–"` | The number, or a word. |
| `unit` | `ReactNode` |  | What it is counted in, such as `ms`. |
| `icon` | `ReactNode` |  | A small picture beside the label. |
| `change` | `string` |  | How it changed, as people read it, such as `+4%`. A sign at the start picks the arrow. |
| `since` | `ReactNode` |  | What it is compared with, such as `since May`. |
| `good` | `boolean` |  | Whether the change is good news. Left out, it has no color. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `variant` | `"plain" \| "card"` | `"plain"` | Without anything around it, or in a card. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
