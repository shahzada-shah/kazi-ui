# Skeleton

Gray shapes that hold the place of content while it loads.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/skeleton-dark.png"><img src="../.github/media/skeleton-light.png" alt="Skeleton" width="560"></picture>

- Text, an avatar, a card, a list and a table, or a block of any size
- As many rows as you expect
- Fades into the real thing when it is there, without a jump
- One quiet word for screen readers, not every bar

## When to use it

- **Use it when:** You know what is coming and it takes a moment: a list of messages, a page of text.
- **Use something else when:** Nobody knows what comes, or it is a small part. Use Spinner. If you know how far it is, use Progress.

## Usage

```tsx
import { Skeleton } from "kazi-ui";

export function Example() {
  return (
    <Skeleton shape="list" rows={3} label="Loading messages" />
  );
}
```

## Examples

### Shapes

Pick the one that is closest to what comes, so nothing jumps.

```tsx
<Skeleton shape="text" rows={4} />
<Skeleton shape="card" />
<Skeleton shape="table" rows={3} columns={3} />
```

### Your own size

A block fills whatever size you give it.

```tsx
<Skeleton shape="block" className="h-24" />
```

### When it is there

Wrap the real thing, and switch loading off. One fades into the other.

```tsx
<Skeleton loading={loading} rows={2}>
  <Paragraph>
    The first boat leaves at six, and the last one at midnight.
  </Paragraph>
</Skeleton>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `shape` | `"text" \| "avatar" \| "card" \| "list" \| "table" \| "block"` | `"text"` | What is on its way. A block takes its size from your classes. |
| `rows` | `number` |  | How many lines of text, or rows of a list or a table. |
| `columns` | `number` | `3` | How many columns a table has. |
| `loading` | `boolean` | `true` | False once it is there. The children then take its place. |
| `label` | `string` | `"Loading"` | What a screen reader says while it loads. |
| `children` | `ReactNode` |  | What it stands for. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
