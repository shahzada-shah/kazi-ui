# Autonomy Control

Sets which actions an agent may take without asking.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/autonomy-control-dark.png"><img src="../.github/media/autonomy-control-light.png" alt="Autonomy Control" width="560"></picture>

- Three levels, each with a sentence that says what it means
- Or levels of your own
- Works like any group of radio buttons

## When to use it

- **Use it when:** People decide how far they trust an agent.
- **Use something else when:** They say yes to one thing. Use Approval Card.

## Usage

```tsx
"use client";

import { AutonomyControl } from "kazi-ui";

export function Example() {
  return (
    <AutonomyControl
      defaultValue="changes"
      onValueChange={(level) => console.log(level)}
    />
  );
}
```

## Examples

### Levels of your own

With words that fit what it does.

```tsx
<AutonomyControl
  title="Replies"
  levels={[
    { value: "draft", label: "Only write a draft", hint: "You send it." },
    { value: "send", label: "Send it", hint: "You see it afterwards." },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"How much it does alone"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `levels` | `readonly AutonomyLevel[]` | `three` | What people can choose, from the least to the most. Left out, there are three. |
| `value` | `string` |  | The level, when you keep it yourself. |
| `defaultValue` | `string` |  | The level at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs with the level that was chosen. |
| `disabled` | `boolean` |  | Nobody can change it now. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
