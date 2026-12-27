# Aspect Ratio Picker

Picks an image format. Each option is drawn in its shape.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/aspect-ratio-picker-dark.png"><img src="../.github/media/aspect-ratio-picker-light.png" alt="Aspect Ratio Picker" width="560"></picture>

- Each shape is an outline, so nobody has to know what 3:2 means
- Square, wide, tall, 4:3 and 3:2, or your own list
- A shape of their own, with a width and a height
- Real radio buttons, so forms and screen readers know them
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People choose how a picture or a film is cut.
- **Use something else when:** You want to keep a picture in a shape. Use Aspect Ratio.

## Usage

```tsx
"use client";

import { AspectRatioPicker } from "kazi-ui";

export function Example() {
  return (
    <AspectRatioPicker
      label="Shape"
      defaultValue="16:9"
      onValueChange={(shape) => console.log(shape)}
    />
  );
}
```

## Examples

### One of their own

Drag the letters, or type.

```tsx
<AspectRatioPicker custom label="Poster" defaultValue="21:9" />
```

### Only a few

For one kind of place.

```tsx
<AspectRatioPicker
  size="small"
  label="Story"
  ratios={["9:16", "4:5", "1:1"]}
  defaultValue="9:16"
  className="max-w-56"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `ratios` | `readonly string[]` | `usual` | The shapes to pick from, each as `width:height`. |
| `custom` | `boolean` | `false` | Adds a shape of your own, with a width and a height to set. |
| `customLabel` | `string` | `"Custom"` | What the custom shape is called. |
| `label` | `string` | `"Shape"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `string \| null` |  | What is picked, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | What is picked at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change. |
| `name` | `string` |  | The name of the value in a form. |
| `required` | `boolean` |  | It has to be filled in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `←  →`: The one beside it
- `↑  ↓`: In a width or a height, one more or less

[Back to the docs](README.md)
