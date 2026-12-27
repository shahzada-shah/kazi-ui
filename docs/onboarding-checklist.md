# Onboarding Checklist

The setup steps for a new account and how many are done.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/onboarding-checklist-dark.png"><img src="../.github/media/onboarding-checklist-light.png" alt="Onboarding Checklist" width="560"></picture>

- Says how many are done, in words and with a bar
- Steps lead to where they are done
- Folds away, or can be put away for good
- A step that has to wait says why

## When to use it

- **Use it when:** Someone is new, and three to seven things get them going.
- **Use something else when:** They must be done in order, on one page. Use Stepper.

## Usage

```tsx
"use client";

import { OnboardingChecklist } from "kazi-ui";

export function Example() {
  return (
    <OnboardingChecklist
      title="Open your first pier"
      defaultDone={["name"]}
      steps={[
        { id: "name", label: "Name your harbor" },
        {
          id: "pier",
          label: "Add a pier",
          hint: "Where boats can stop.",
          href: "#pier",
        },
        { id: "crew", label: "Invite your crew", href: "#crew" },
        {
          id: "open",
          label: "Sell the first ticket",
          locked: "Add a pier first.",
        },
      ]}
      onDismiss={() => console.log("Put away")}
    />
  );
}
```

## Examples

### Your app checks them off

People cannot do it by hand.

```tsx
<OnboardingChecklist
  readOnly
  title="Account"
  done={["mail"]}
  steps={[
    { id: "mail", label: "Confirm your email" },
    { id: "photo", label: "Add a photo", href: "#photo" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `readonly Step[]` | `[]` | What there is to do. |
| `done` | `readonly string[]` |  | The ones that are done, by id, when you keep them yourself. |
| `defaultDone` | `readonly string[]` | `[]` | The ones that are done at the start. |
| `onDoneChange` | `(done: readonly string[]) => void` |  | Runs when someone checks one off, or takes that back. |
| `onStep` | `(id: string) => void` |  | Runs when someone presses the name of a step. |
| `title` | `ReactNode` | `"Get started"` |  |
| `defaultOpen` | `boolean` | `true` | Whether the steps show at the start. |
| `onDismiss` | `() => void` |  | Runs when someone puts it away for good. It adds a button for that. |
| `readOnly` | `boolean` | `false` | People cannot check steps off. Your app knows what is done. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: Through the steps
- `Space`: Check one off

[Back to the docs](README.md)
