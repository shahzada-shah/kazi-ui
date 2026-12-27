# Form

Collects the values of its fields and checks them before sending.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/form-dark.png"><img src="../.github/media/form-light.png" alt="Form" width="560"></picture>

- A list of what is wrong at the top, and each line goes to its field
- Goes to the first field that is wrong
- Reads what each field asks for: required, an email address, a least and a most
- A check of your own on top of that
- What was wrong goes as soon as it is right

## When to use it

- **Use it when:** Several fields are sent together.
- **Use something else when:** There is one field, like a search. Input does that on its own.

## Usage

```tsx
"use client";

import { Button, Form, Input } from "kazi-ui";

export function Example() {
  return (
    <Form
      aria-label="Book a trip"
      onSend={(data) => console.log(Object.fromEntries(data))}
    >
      {(errors) => (
        <>
          <Input
            name="name"
            label="Name"
            autoComplete="name"
            required
            error={errors.name}
          />
          <Input
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            required
            error={errors.email}
          />
          <Button type="submit" className="justify-self-start">
            Book
          </Button>
        </>
      )}
    </Form>
  );
}
```

## Examples

### A check of your own

It gets everything in the form.

```tsx
<Form
  aria-label="New password"
  check={(data) =>
    data.get("again") === data.get("password")
      ? {}
      : { again: "The two are not the same." }
  }
>
  {(errors) => (
    <>
      <Input
        name="password"
        type="password"
        label="New password"
        minLength={8}
        required
        error={errors.password}
      />
      <Input
        name="again"
        type="password"
        label="Once more"
        required
        error={errors.again}
      />
      <Button type="submit" variant="soft" className="justify-self-start">
        Save
      </Button>
    </>
  )}
</Form>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode \| (errors: FormErrors) => ReactNode` |  | The fields. As a function it gets what is wrong, by the name of the field. |
| `check` | `(data: FormData) => FormErrors \| undefined` |  | Says what is wrong by the name of the field, on top of what each field asks for itself. |
| `onSend` | `(data: FormData) => void` |  | Runs with everything in it, once nothing is wrong. |
| `summary` | `(count: number) => string` | `(count) => (count === 1 ? "One thing to fix" : `${count} things to fix`)` | What the list at the top is called. |
| `gap` | `3 \| 4 \| 6` | `4` | The room between the fields, in steps of 4 pixels. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<form>` does.

[Back to the docs](README.md)
