# Fieldset

A titled group of form fields.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/fieldset-dark.png"><img src="../.github/media/fieldset-light.png" alt="Fieldset" width="560"></picture>

- A real fieldset, so screen readers say what the fields are part of
- Turn it off, and every field in it is off
- One column or two, where there is room
- A line about it, and an error for all of them

## When to use it

- **Use it when:** A form has parts, such as an address and a payment.
- **Use something else when:** You want a panel with a header and actions. Use Card.

## Usage

```tsx
import { Fieldset, Input } from "kazi-ui";

export function Example() {
  return (
    <Fieldset legend="Address" description="Where the tickets go." columns={2}>
      <Input label="Street" defaultValue="12 Pier Road" />
      <Input label="City" defaultValue="West Bay" />
    </Fieldset>
  );
}
```

## Examples

### In a panel

For a page with several of them.

```tsx
<Fieldset variant="card" legend="News" gap="small" className="max-w-sm">
  <Checkbox label="New routes" defaultChecked />
  <Checkbox label="Late boats" />
</Fieldset>
```

### All of it off

One word turns off everything inside.

```tsx
<Fieldset disabled legend="Invoice" className="max-w-sm">
  <Input label="Company" defaultValue="Harbor Lines" />
  <Switch label="Send a copy" />
</Fieldset>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `legend` | `ReactNode` |  | What the fields have in common. |
| `description` | `ReactNode` |  | A quieter line under it. |
| `error` | `ReactNode` |  | What is wrong with them together. It is read out. |
| `gap` | `"small" \| "medium" \| "large"` | `"medium"` | The room between the fields. |
| `columns` | `1 \| 2` | `1` | Puts them in two columns where there is room. |
| `variant` | `"plain" \| "card"` | `"plain"` | On the page, or in a panel. |
| `children` | `ReactNode` |  | The fields. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<fieldset>` does.

[Back to the docs](README.md)
