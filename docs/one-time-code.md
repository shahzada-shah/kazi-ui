# One-Time Code

A field for the code in a text message, one box per digit.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/one-time-code-dark.png"><img src="../.github/media/one-time-code-light.png" alt="One-Time Code" width="560"></picture>

- One real field under the boxes, so a paste and a password manager work
- The phone offers the code from the message
- Digits only, or letters as well
- Runs once the last one is in
- A hint, an error and three sizes

## When to use it

- **Use it when:** Someone gets a short code in a message or an app, and types it here.
- **Use something else when:** It is a password, or longer than eight. Use Input.

## Usage

```tsx
"use client";

import { OneTimeCode } from "kazi-ui";

export function Example() {
  return (
    <OneTimeCode
      label="Code from the message"
      hint="It works for 10 minutes."
      onComplete={(code) => console.log(code)}
    />
  );
}
```

## Examples

### With letters

For a booking code.

```tsx
<OneTimeCode kind="text" length={4} label="Booking code" defaultValue="K7" />
```

### Not right

Say what to do next.

```tsx
<OneTimeCode
  label="Code"
  defaultValue="482193"
  error="That code is too old. Ask for a new one."
/>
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
| `length` | `number` | `6` | How many letters or digits it has. |
| `kind` | `"numbers" \| "text"` | `"numbers"` | Only digits, or letters as well. |
| `value` | `string` |  | What is in it, when you keep it yourself. |
| `defaultValue` | `string` |  | What is in it at the start. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change. |
| `onComplete` | `(value: string) => void` |  | Runs once the last one is in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

[Back to the docs](README.md)
