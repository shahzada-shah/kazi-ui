# Input

A one-line text field with a label, a hint and an error.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/input-dark.png"><img src="../.github/media/input-light.png" alt="Input" width="560"></picture>

- Outline, soft and quiet, in the sizes of a button
- A label above, or one inside that steps up
- Hints and errors that open without a jump
- Icons, fixed words before and after, a cross, a count and an eye for passwords
- A minus and a plus for numbers
- No browser offers under it, until you say what it is for with autoComplete

## When to use it

- **Use it when:** Someone writes a few words or a number: a name, an address, a search.
- **Use something else when:** It takes more than a line. Use Textarea. For a date use Calendar, and for a choice from a list use Dropdown.

## Usage

```tsx
"use client";

import { Input } from "kazi-ui";

export function Example() {
  return (
    <Input
      label="Email"
      type="email"
      placeholder="you@studio.com"
      onValueChange={(email) => console.log(email)}
    />
  );
}
```

## Examples

### The label inside

It saves a line, and still says what the field is for once it is filled in.

```tsx
<Input labelAt="inside" label="Full name" />
<Input labelAt="inside" label="Website" before="https://" />
```

### Something is wrong

Say how to put it right. It takes the place of the hint, and a screen reader says it when it comes in.

```tsx
<Input
  label="Email"
  defaultValue="noor@studio"
  error="An address looks like you@studio.com"
/>
```

### Search

The cross shows once there is something to clear. Without a label, give it an aria-label.

```tsx
<Input
  type="search"
  aria-label="Search"
  icon={<SearchIcon />}
  placeholder="Search"
  clearable
/>
```

### A password

The eye at the end comes with the type.

```tsx
<Input type="password" label="Password" hint="At least eight characters" />
```

### A minus and a plus

For a small number. They go by `step`, and stop at `min` and `max`.

```tsx
<Input type="number" stepper label="Seats" min={1} max={8} defaultValue={2} />
```

### Your own style

Your classes go on the outside, and win over the built-in ones. Everything else goes to the input itself.

```tsx
<Input aria-label="Yours" defaultValue="Yours" className="font-mono" />
<Input
  aria-label="Built in"
  defaultValue="Built in"
  theme="dark"
  corners="square"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `type` | `"text" \| "email" \| "password" \| "search" \| "tel" \| "url" \| "number"` | `"text"` | What is typed in it. A password can be shown with the eye at the end. |
| `value` | `string \| number` |  | What is in it, when you keep it yourself. |
| `defaultValue` | `string \| number` |  | What is in it at the start. |
| `icon` | `ReactNode` |  | Shown at the front, such as a magnifier. |
| `before` | `ReactNode` |  | Fixed words before what is typed, such as `https://`. |
| `after` | `ReactNode` |  | Fixed words after it, such as `kg`. |
| `end` | `ReactNode` |  | Anything at the end, such as a small button. |
| `clearable` | `boolean` | `false` | Adds a cross that empties it. |
| `stepper` | `boolean` | `false` | Adds a minus and a plus to a number. They go by `step`, and stop at `min` and `max`. |
| `labels` | `{ clear?: string; show?: string; less?: string; more?: string }` |  | What the small buttons are called, for screen readers. |
| `label` | `string` |  | What goes in it. |
| `labelAt` | `"above" \| "inside"` | `"above"` | Above the field, or inside it, from where it steps up once there is something to read. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `count` | `boolean` | `false` | Counts the characters. With a `maxLength` it shows how many are left near the end. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change, with the text. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Tab`: Go to the next field

[Back to the docs](README.md)
