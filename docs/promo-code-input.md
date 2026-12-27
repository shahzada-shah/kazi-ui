# Promo Code Input

A field for a discount code, with the result under it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/promo-code-input-dark.png"><img src="../.github/media/promo-code-input-light.png" alt="Promo Code Input" width="560"></picture>

- Waits while your app checks the code
- Says what is wrong, in your words
- A code that works turns into a tag that can be taken away
- Tells screen readers what happened

## When to use it

- **Use it when:** People have a code that changes the price.
- **Use something else when:** The code signs them in. Use One-Time Code.

## Usage

```tsx
"use client";

import { PromoCodeInput } from "kazi-ui";

export function Example() {
  return (
    <PromoCodeInput
      hint="Try HARBOR20."
      onApply={async (code) => {
        await new Promise((done) => setTimeout(done, 600));
        if (code.toUpperCase() !== "HARBOR20")
          throw new Error("This code ended in May.");
        return "20% off";
      }}
    />
  );
}
```

## Examples

### It counts

What it does stands beside it.

```tsx
<PromoCodeInput defaultValue={{ code: "SUMMER", detail: "$5 off" }} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `onApply` | `(code: string) => ReactNode \| void \| Promise<ReactNode \| void>` |  | Checks a code. Return what it does, or throw an Error with what is wrong. It can be a promise. |
| `onRemove` | `(code: string) => void` |  | Runs when the code is taken away again. |
| `value` | `AppliedCode \| null` |  | The code that counts, when you keep it yourself. Nothing is `null`. |
| `defaultValue` | `AppliedCode \| null` | `null` | The code that counts at the start. |
| `label` | `string` | `"Promo code"` | What goes in it. |
| `hint` | `ReactNode` |  | A line of help. |
| `placeholder` | `string` | `"Enter a code"` | The words the empty field shows. |
| `applyLabel` | `string` | `"Apply"` | What the button says. |
| `wrongLabel` | `string` | `"This code does not work."` | What it says when a code does not work, and nothing better was given. |
| `removeLabel` | `string` | `"Remove the code"` | What the cross is called, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Enter`: Try the code

[Back to the docs](README.md)
