# Style Presets

A grid of image styles, each with a sample.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/style-presets-dark.png"><img src="../.github/media/style-presets-light.png" alt="Style Presets" width="560"></picture>

- A picture and a name for each
- One of them is chosen, with a line and a check
- In one row that can be moved, or in as many as it takes
- Pictures, or anything you draw
- Sent with a form, with a label, a hint and an error
- Three sizes

## When to use it

- **Use it when:** A name alone does not say how the result will look.
- **Use something else when:** They choose a color. Use Swatch Picker.

## Usage

```tsx
import { StylePresets } from "kazi-ui";

export function Example() {
  return (
    <StylePresets
      defaultValue="photo"
      items={[
        { value: "photo", name: "Photo", picture: "/photos/pier.jpg" },
        { value: "evening", name: "Evening", picture: "/photos/dusk.jpg" },
        { value: "mist", name: "Mist", picture: "/photos/fog.jpg" },
        { value: "postcard", name: "Postcard", picture: "/photos/ferry.jpg" },
        { value: "none", name: "No style" },
      ]}
    />
  );
}
```

## Examples

### In several rows

Some may not be chosen.

```tsx
<div className="w-full max-w-xs">
  <StylePresets
    wrap
    size="small"
    label="Look"
    defaultValue="mist"
    items={[
      { value: "photo", name: "Photo", picture: "/photos/pier.jpg" },
      { value: "evening", name: "Evening", picture: "/photos/dusk.jpg" },
      { value: "mist", name: "Mist", picture: "/photos/fog.jpg" },
      {
        value: "postcard",
        name: "Postcard",
        picture: "/photos/ferry.jpg",
        disabled: true,
      },
    ]}
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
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
| `items` | `readonly Choice[]` |  | The styles to choose from. |
| `wrap` | `boolean` |  | One row that can be moved, or as many rows as it takes. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Tab`: To the styles, and out of them
- `← →`: Choose the one before, the next one

[Back to the docs](README.md)
