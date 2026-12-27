# Field

Adds a label, a hint and an error to any control.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/field-dark.png"><img src="../.github/media/field-light.png" alt="Field" width="560"></picture>

- The label, the hint and the error belong to the control for screen readers
- An error takes the place of the hint, and is read out
- A mark for what has to be filled in, or a word for what does not
- Something across from the label, such as a link
- One label for several controls
- Three sizes, which fit an Input of the same size

## When to use it

- **Use it when:** You have a control of your own that should look like the rest of the form.
- **Use something else when:** The control has a label already, like Input and Dropdown do.

## Usage

```tsx
import { Field } from "kazi-ui";

export function Example() {
  return (
    <Field label="Boat" hint="As it is painted on the hull." required>
      <input className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:border-foreground" />
    </Field>
  );
}
```

## Examples

### Something is wrong

The words take the place of the hint.

```tsx
<Field label="Time of arrival" error="The pier is closed at that time.">
  <input
    defaultValue="03:00"
    className="h-10 w-full rounded-xl border border-danger bg-surface px-3 text-sm outline-none"
  />
</Field>
```

### More than one control

The label names all of them.

```tsx
<Field
  group
  label="How it was"
  optional="optional"
  beside={<TextLink href="#">Why we ask</TextLink>}
>
  <Rating aria-label="Stars" />
</Field>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | What the control is called. |
| `hint` | `ReactNode` |  | A quiet line under it. |
| `error` | `ReactNode` |  | What is wrong. It takes the place of the hint, and is read out. |
| `required` | `boolean` | `false` | It has to be filled in. A mark says so, and the control knows. |
| `optional` | `string` |  | The words behind the label when it may stay empty, such as `optional`. |
| `beside` | `ReactNode` |  | Something across from the label, such as a link. |
| `group` | `boolean` | `false` | For more than one control, such as a few buttons. The label then names all of them together. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | The size of the words. It fits an Input of the same size. |
| `disabled` | `boolean` | `false` | Dims it, and turns the control off. |
| `children` | `ReactElement \| (control: FieldControl) => ReactNode \| ReactNode` |  | Your control. It gets an id and what it needs for screen readers. Or a function that gets them. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
