# Signature Pad

A box to sign in, by drawing or typing.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/signature-pad-dark.png"><img src="../.github/media/signature-pad-light.png" alt="Signature Pad" width="560"></picture>

- Works with a finger, a pen and the mouse
- Takes back a line, or all of it
- People who cannot draw type their name
- Gives you the lines as a path that stays sharp

## When to use it

- **Use it when:** Someone agrees to something, and a drawn name is expected.
- **Use something else when:** A check is enough. Use Checkbox.

## Usage

```tsx
import { SignaturePad } from "kazi-ui";

export function Example() {
  return (
    <SignaturePad label="Sign here" hint="Use a finger, a pen or the mouse." />
  );
}
```

## Examples

### Only by hand

Leave the typed name out only when it is not allowed.

```tsx
<SignaturePad
  typing={false}
  label="Captain"
  size="small"
  className="max-w-xs"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Signature"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `onValueChange` | `(value: SignatureValue \| null) => void` |  | Runs after each line, and on every letter of a name. Null when it is empty. |
| `typing` | `boolean` | `true` | Lets people type their name instead. |
| `autofill` | `boolean` |  | Lets the browser fill in what people saved. |
| `labels` | `{ clear?: string; undo?: string; type?: string; draw?: string; name?: string }` |  | What the buttons and the field say. |
| `name` | `string` |  | The name of the value in a form. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

[Back to the docs](README.md)
