# Environment Variables

Edit an app's variables. Values stay hidden until they are shown.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/environment-variables-dark.png"><img src="../.github/media/environment-variables-light.png" alt="Environment Variables" width="560"></picture>

- Secrets stay hidden until someone asks
- Add, change and remove in place
- Says when a name is wrong or already there
- Copy one without showing it

## When to use it

- **Use it when:** People set up a server or an app that runs somewhere else.
- **Use something else when:** They are settings people know by name. Use a Form.

## Usage

```tsx
"use client";

import { EnvironmentVariables } from "kazi-ui";

export function Example() {
  return (
    <EnvironmentVariables
      defaultVariables={[
        {
          key: "DATABASE_URL",
          value: "postgres://harbor:tide@db.example.com/boats",
        },
        { key: "TICKET_KEY", value: "kz_live_8Qm2vT5xLr0pWn7e" },
        { key: "TIME_ZONE", value: "Europe/Lisbon", open: true },
      ]}
      onVariablesChange={(variables) => console.log(variables.length)}
    />
  );
}
```

## Examples

### Only to look at

Nobody can change them here.

```tsx
<EnvironmentVariables
  readOnly
  title="Set by your team"
  defaultVariables={[
    { key: "REGION", value: "eu-west", open: true },
    { key: "MAIL_KEY", value: "m_2201" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Environment variables"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `variables` | `readonly Item[]` |  | The variables, when you keep them yourself. |
| `defaultVariables` | `readonly Item[]` | `[]` | The variables at the start. |
| `onVariablesChange` | `(variables: readonly Item[]) => void` |  | Runs with all of them after every change. |
| `readOnly` | `boolean` | `false` | Only to look at. |
| `empty` | `ReactNode` | `"No variables yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Enter`: Save what you wrote
- `Esc`: Leave it as it was

[Back to the docs](README.md)
