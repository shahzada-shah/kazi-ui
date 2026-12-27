# Model Picker

A menu of AI models with their strengths and prices.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/model-picker-dark.png"><img src="../.github/media/model-picker-light.png" alt="Model Picker" width="560"></picture>

- What each one holds, how quick it is and what it costs
- What it can do, in words
- Arrow keys, and letters to jump to a name
- Screen readers hear all of it in full words

## When to use it

- **Use it when:** People can choose who answers.
- **Use something else when:** There is one model. Say its name, and leave out the button.

## Usage

```tsx
"use client";

import { ModelPicker } from "kazi-ui";

export function Example() {
  return (
    <ModelPicker
      models={[
        {
          label: "Harbor Large",
          hint: "For long and hard questions.",
          context: 400000,
          speed: 1,
          cost: 3,
          abilities: ["Images", "Tools"],
        },
        {
          label: "Harbor Small",
          hint: "For most of the day.",
          context: 200000,
          speed: 2,
          cost: 2,
          abilities: ["Images", "Tools"],
        },
        {
          label: "Harbor Mini",
          hint: "For short answers.",
          context: 32000,
          speed: 3,
          cost: 1,
        },
      ]}
      onValueChange={(model) => console.log(model)}
    />
  );
}
```

## Examples

### In a bar

Small and quiet, beside other buttons.

```tsx
<ModelPicker
  variant="quiet"
  size="small"
  models={[
    { label: "Harbor Small", context: 200000, speed: 2, cost: 2 },
    { label: "Harbor Mini", context: 32000, speed: 3, cost: 1 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `models` | `readonly Model[]` | `[]` | What people can choose from. |
| `value` | `string` |  | The one that is chosen, when you keep it yourself. |
| `defaultValue` | `string` |  | The one that is chosen at the start. Left out, it is the first. |
| `onValueChange` | `(value: string) => void` |  | Runs when another is chosen. |
| `label` | `string` | `"Model"` | What is chosen, for screen readers. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"outline"` | How the button looks. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the button is. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

## Keyboard

- `↓`: Open the list
- `↑ ↓`: Go through it
- `Letters`: Go to a name
- `Enter, Space`: Choose
- `Esc`: Close it

[Back to the docs](README.md)
