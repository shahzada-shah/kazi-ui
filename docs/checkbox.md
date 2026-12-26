# Checkbox

Pick any number of things, with a check that draws itself.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/checkbox-dark.png"><img src="../.github/media/checkbox-light.png" alt="Checkbox" width="560"></picture>

- On, off and mixed, for a list where only some are picked
- A check that draws itself, pops or fills, at your speed
- On its own or as a card
- A line through the words, for things to do
- Light and dark, corners, motion and an accent, like every component

## When to use it

- **Use it when:** People pick any number of things, or agree to one. Nothing happens until they send the form.
- **Use something else when:** It takes effect at once. Use Switch. If only one can be picked, use Radio Group.

## Usage

```tsx
"use client";

import { Checkbox } from "kazi-ui";

export function Example() {
  return (
    <Checkbox label="Send me the report" defaultChecked onCheckedChange={setReport} />
  );
}
```

## Examples

### All of them

Give the one at the top “mixed” while only some are picked. A press then picks all.

```tsx
<Checkbox
  label="All files"
  checked={picked.length === files.length ? true : picked.length ? "mixed" : false}
  onCheckedChange={(on) => setPicked(on ? files : [])}
/>
```

### In a form

It is a real check box underneath, so a name sends it and required works.

```tsx
<Checkbox name="terms" required label={<>I have read the <a href="/rules">house rules</a></>} />
```

### Things to do

The line follows the words over as many rows as they need.

```tsx
{jobs.map((job) => <Checkbox key={job} strike label={job} />)}
```

### How it checks

Pick how it comes in, and how fast by name or in milliseconds.

```tsx
<Checkbox label="Pops" checkMotion="pop" defaultChecked />
<Checkbox label="Fills, slowly" checkMotion="fill" checkSpeed="slow" defaultChecked />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean \| "mixed"` |  | Whether it is checked. Mixed is for a list where only some are. |
| `defaultChecked` | `boolean` | `false` | Whether it is checked at the start, when you do not keep it yourself. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Runs on every change. |
| `checkMotion` | `"draw" \| "pop" \| "fill" \| "none"` | `"draw"` | How the check comes in: it draws itself, pops, or fills from the middle. |
| `checkSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `strike` | `boolean` | `false` | Draws a line through the words once it is checked, for a list of things to do. |
| `label` | `ReactNode` |  | The words beside it. A press on them counts too. Without them, give it an `aria-label`. |
| `hint` | `ReactNode` |  | A quieter line under the words. |
| `error` | `ReactNode` |  | What is wrong. It takes the place of the hint, and is read out. |
| `variant` | `"plain" \| "card"` | `"plain"` | On its own, or as a card that can be pressed anywhere. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Space`: Check it or uncheck it

[Back to the docs](README.md)
