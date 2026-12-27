# Checkbox Group

Several checkboxes under one label, with an optional "select all".

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/checkbox-group-dark.png"><img src="../.github/media/checkbox-group-light.png" alt="Checkbox Group" width="560"></picture>

- One label, one hint and one error for all of them
- A box on top that checks all, and shows when only some are
- A most, after which the others rest
- Under each other, beside each other, or as cards
- Real check boxes, so forms and screen readers know them

## When to use it

- **Use it when:** People can pick any number from a short list.
- **Use something else when:** Only one can be right. Use Radio Group.

## Usage

```tsx
"use client";

import { CheckboxGroup } from "kazi-ui";

export function Example() {
  return (
    <CheckboxGroup
      label="Tell me about"
      hint="You can change this at any time."
      items={["Late boats", "New routes", "Weather"]}
      defaultValue={["Late boats"]}
      onValueChange={(topics) => console.log(topics)}
    />
  );
}
```

## Examples

### All of them

The box on top shows a line when only some are checked.

```tsx
<CheckboxGroup
  label="Ports"
  all="Every port"
  items={["West Bay", "North Pier", "Old Harbor"]}
  defaultValue={["West Bay"]}
/>
```

### Cards, beside each other

With a line under each, and at most two.

```tsx
<CheckboxGroup
  variant="card"
  inline
  max={2}
  label="Extras"
  hint="Pick up to two."
  items={[
    { label: "Bike", hint: "Goes on the lower deck" },
    { label: "Dog", hint: "Stays on a lead" },
    { label: "Car", hint: "Up to 4.5 m" },
  ]}
  defaultValue={["Bike"]}
/>
```

### An error

It takes the place of the hint.

```tsx
<CheckboxGroup
  inline
  label="Days"
  required
  error="Pick one day at least."
  items={["Mon", "Tue", "Wed", "Thu", "Fri"]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What all of them are about. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with them. It takes the place of the hint, and is read out. |
| `items` | `readonly (string \| CheckboxGroupItem)[]` | `[]` | The boxes, as words or with more to say. |
| `value` | `readonly string[]` |  | What is checked, when you keep it yourself. |
| `defaultValue` | `readonly string[]` | `[]` | What is checked at the start. |
| `onValueChange` | `(value: string[]) => void` |  | Runs on every change, with all that is checked, in the order of the list. |
| `all` | `boolean \| string` | `false` | Adds a box on top that checks all of them, or none. A text says what it is called. |
| `max` | `number` |  | The most that can be checked. The others rest until one is let go. |
| `variant` | `"plain" \| "card"` | `"plain"` | Each on its own, or as a card. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `inline` | `boolean` | `false` | Puts them beside each other. |
| `checkMotion` | `CheckboxProps["checkMotion"]` |  | How the check comes in, as in Checkbox. |
| `name` | `string` |  | The name of the value in a form. It is sent once for each that is checked. |
| `required` | `boolean` |  | Marks that one of them has to be checked. Say what is missing with `error`. |
| `disabled` | `boolean` | `false` | Dims all of them. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the next box
- `Space`: Check it, or let it go

[Back to the docs](README.md)
