# Clipboard

A copy button that confirms it worked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/clipboard-dark.png"><img src="../.github/media/clipboard-light.png" alt="Clipboard" width="560"></picture>

- A button with words, or only an icon
- A field that shows what is copied
- The icon turns into a check, and a screen reader hears it
- Says so when the browser does not allow it

## When to use it

- **Use it when:** People take something with them exactly as it is: an address, a key, a command.
- **Use something else when:** They need to change it first. Use Input.

## Usage

```tsx
"use client";

import { Clipboard } from "kazi-ui";

export function Example() {
  return (
    <Clipboard
      mode="field"
      label="Invite link"
      value="https://harbor.example/join/7f3a"
      onCopied={(copied) => console.log(copied)}
    />
  );
}
```

## Examples

### A button

With words, it says when it is done in the same place.

```tsx
<Clipboard value="npm install kazi-ui">Copy command</Clipboard>
<Clipboard
  value="npm install kazi-ui"
  variant="quiet"
  label="Copy the command"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is copied. |
| `children` | `ReactNode` |  | Words on the button. Without any it is a round button with an icon. |
| `mode` | `"button" \| "field"` | `"button"` | A button on its own, or a field that shows what is copied with the button in it. |
| `label` | `string` |  | What it copies: the label of the field, or the name of the button for screen readers. |
| `hint` | `ReactNode` |  | A line under the field that helps. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"soft"` | How much the button stands out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `copiedLabel` | `string` |  | What it says once it is copied. |
| `failedLabel` | `string` |  | What it says when the browser does not allow it. |
| `onCopied` | `(value: string) => void` |  | Runs once it is copied. |
| `disabled` | `boolean` |  | Off: it can be seen, and not used. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Enter`: Copy it

[Back to the docs](README.md)
