# Secret Field

An API key or password that stays hidden until it is shown.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/secret-field-dark.png"><img src="../.github/media/secret-field-light.png" alt="Secret Field" width="560"></picture>

- It is not on the page until it is shown
- The last letters stay readable, so people know which one it is
- Copies it without showing it
- Either button can be left out

## When to use it

- **Use it when:** People need a key or a code from you, and others may see the screen.
- **Use something else when:** They type it. Use Input with the password type.

## Usage

```tsx
import { SecretField } from "kazi-ui";

export function Example() {
  return (
    <SecretField
      label="Key for the harbor map"
      value="harbor-map-2f9c-71aa-9f3a"
      hint="Keep it to yourself."
    />
  );
}
```

## Examples

### Only to copy

It can be used, and not seen.

```tsx
<SecretField hidden label="Door code" value="4821-9930-1175" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `labelAt` | `"above" \| "inside"` |  | Above the field, or inside it, from where it steps up once there is something to read. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `icon` | `ReactNode` |  | Shown at the front, such as a magnifier. |
| `before` | `ReactNode` |  | Fixed words before what is typed, such as `https://`. |
| `after` | `ReactNode` |  | Fixed words after it, such as `kg`. |
| `value` | `string` | `""` | What is kept secret. It is only on the page while it is shown. |
| `ending` | `number` | `4` | How many letters at the end stay readable, so people know which one it is. |
| `hidden` | `boolean` | `false` | Leaves out the button that shows it. |
| `noCopy` | `boolean` | `false` | Leaves out the button that copies it. |
| `onReveal` | `() => void` |  | Runs once it was shown, or copied. |
| `onCopied` | `() => void` |  | Called once it is copied. |
| `revealLabel` | `string` | `"Show it"` | What the button says to screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

[Back to the docs](README.md)
