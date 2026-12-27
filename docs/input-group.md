# Input Group

A field with text, a menu or a button attached to it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/input-group-dark.png"><img src="../.github/media/input-group-light.png" alt="Input Group" width="560"></picture>

- Anything at the start and at the end, on one line and one border
- Buttons and Dropdowns fit the height by themselves
- A label, a hint and an error, read out as they change
- Three sizes, as tall as Input and Button

## When to use it

- **Use it when:** What someone types belongs together with a unit, a choice or an action.
- **Use something else when:** It only needs an icon or a few fixed words. Input has those.

## Usage

```tsx
import { Button, InputGroup } from "kazi-ui";

export function Example() {
  return (
    <InputGroup
      label="Your page"
      start="harbor.app/"
      end={
        <Button size="small" variant="soft">
          Check
        </Button>
      }
      placeholder="your-name"
    />
  );
}
```

## Examples

### With a choice

Two things to fill in, in one place.

```tsx
<InputGroup
  label="Phone"
  type="tel"
  placeholder="555 0142"
  start={
    <Dropdown
      size="small"
      variant="quiet"
      label="Country"
      items={["US +1", "UK +44", "KE +254"]}
      defaultValue="US +1"
    />
  }
  className="max-w-sm"
/>
```

### Both sides

An icon first, and fixed words last.

```tsx
<InputGroup
  label="Distance"
  type="number"
  defaultValue="12"
  start={<PinIcon />}
  end="km"
  className="max-w-xs"
/>
```

### An error

It stays joined.

```tsx
<InputGroup
  label="Invite"
  type="email"
  defaultValue="noor@harbor"
  error="This address has no ending."
  end={<Button size="small">Send</Button>}
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `start` | `ReactNode` |  | What stands before the words: fixed text, an icon, a Button or a Dropdown. Give several in a list. |
| `end` | `ReactNode` |  | What stands after them. |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `onValueChange` | `(value: string) => void` |  | Runs on every change, with the text. |
| `type` | `"text" \| "email" \| "password" \| "search" \| "tel" \| "url" \| "number"` | `"text"` | What is typed in it. A password can be shown with the eye at the end. |
| `value` | `string \| number` |  | What is in it, when you keep it yourself. |
| `defaultValue` | `string \| number` |  | What is in it at the start. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `Tab`: From one part to the next

[Back to the docs](README.md)
