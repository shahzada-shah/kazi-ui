# Availability Editor

Opening hours for each day of the week.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/availability-editor-dark.png"><img src="../.github/media/availability-editor-light.png" alt="Availability Editor" width="560"></picture>

- A switch for each day
- As many times in a day as it needs
- Says when two overlap, or one ends before it starts
- The same times you type into Timepicker

## When to use it

- **Use it when:** People say when they are open, or when they can be booked.
- **Use something else when:** It is one day. Use Timepicker.

## Usage

```tsx
import { AvailabilityEditor } from "kazi-ui";

export function Example() {
  return (
    <AvailabilityEditor
      label="When the ticket office is open"
      defaultValue={{
        1: [
          { from: "08:00", to: "12:00" },
          { from: "13:00", to: "17:00" },
        ],
        3: [{ from: "08:00", to: "17:00" }],
        5: [{ from: "08:00", to: "14:00" }],
      }}
    />
  );
}
```

## Examples

### At the same time

It says so under the hours, and keeps what was typed.

```tsx
<AvailabilityEditor
  size="small"
  locale="en-GB"
  label="Tours"
  defaultValue={{
    2: [
      { from: "09:00", to: "12:00" },
      { from: "11:00", to: "15:00" },
    ],
  }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Opening hours"` | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `value` | `Partial<Record<number, TimeSpan[]>>` |  | The hours, when you keep them yourself. |
| `defaultValue` | `Partial<Record<number, TimeSpan[]>>` | `{}` | The hours at the start. |
| `onValueChange` | `(value: WeekHours) => void` |  | Runs on every change. |
| `fresh` | `TimeSpan` | `{ from: "09:00", to: "17:00" }` | What a day that is opened starts with. |
| `locale` | `string` | `"en-US"` | Decides the names of the days, the first one, and how times are written. |
| `labels` | `{ closed?: string; add?: string; remove?: string; from?: string; to?: string }` |  | What it says in its small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

[Back to the docs](README.md)
