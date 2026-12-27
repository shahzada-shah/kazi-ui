# Generation Placeholder

Holds the space of an image while it is being generated.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/generation-placeholder-dark.png"><img src="../.github/media/generation-placeholder-light.png" alt="Generation Placeholder" width="560"></picture>

- Keeps the shape, so nothing jumps when it is there
- Says what is made, and how far it is
- The result fades in
- Pictures, films or anything else

## When to use it

- **Use it when:** Making something takes more than a second or two.
- **Use something else when:** It only loads. Use Skeleton.

## Usage

```tsx
import { GenerationPlaceholder } from "kazi-ui";

export function Example() {
  return (
    <GenerationPlaceholder label="Drawing a ferry" progress={0.42} />
  );
}
```

## Examples

### Ready

The children take its place.

```tsx
<GenerationPlaceholder ready ratio="16 / 9" className="max-w-xs">
  <img src="/photos/ferry.jpg" alt="A ferry" />
</GenerationPlaceholder>
```

### Nobody knows how long

Leave the progress out.

```tsx
<GenerationPlaceholder
  ratio="1"
  label="Making a poster"
  className="max-w-40"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Making a picture"` | What is being made. |
| `progress` | `number` |  | How far it is, from 0 to 1. Left out, nobody knows. |
| `ratio` | `string` | `"4 / 3"` | The shape it will have, such as `16 / 9`. |
| `ready` | `boolean` | `false` | It is ready, and the children take its place. |
| `children` | `ReactNode` |  | What was made. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
