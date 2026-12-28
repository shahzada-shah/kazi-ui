# Procedure

Steps for a person, where the next one waits until it is safe.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/procedure-dark.png"><img src="../.github/media/procedure-light.png" alt="Procedure" width="560"></picture>

- One step open at a time, with the rest named around it
- Live readings a step waits for, each met or not
- The next step cannot be pressed until all are met
- Going back is always possible
- Each new step is read out

## When to use it

- **Use it when:** Steps have to be done in order, and some depend on a reading.
- **Use something else when:** The order does not matter. Use an Onboarding Checklist. For a form in parts, use a Stepper.

## Usage

```tsx
import { Procedure } from "kazi-ui";

export function Example() {
  const steps = [
    {
      id: "stop",
      title: "Stop the pump",
      detail: "Use the switch on the panel, not the emergency stop.",
    },
    {
      id: "drain",
      title: "Let the pressure out",
      detail: "Open the drain valve slowly.",
      needs: [
        { label: "Pump", target: "stopped", value: "0 rpm", met: true },
        {
          label: "Line pressure",
          target: "under 0.5 bar",
          value: "0.2 bar",
          met: true,
        },
      ],
    },
    { id: "filter", title: "Change the filter" },
  ];

  return (
    <Procedure title="Change the filter" steps={steps} defaultAt={1} />
  );
}
```

## Examples

### Held back

The pressure is still too high, so the next step cannot be pressed.

```tsx
<Procedure
  title="Open the vessel"
  steps={[
    {
      id: "vent",
      title: "Vent the vessel",
      needs: [
        {
          label: "Pressure",
          target: "under 0.1 bar",
          value: "1.4 bar",
          met: false,
        },
        {
          label: "Temperature",
          target: "under 40 °C",
          value: "31 °C",
          met: true,
        },
      ],
    },
    { id: "open", title: "Open the lid" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Procedure"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `steps` | `readonly ProcedureStep[]` | `[]` | The steps, in order. |
| `at` | `number` |  | The step it is at, from 0, when you keep it yourself. As many as there are steps is done. |
| `defaultAt` | `number` | `0` | The step it starts at. |
| `onAtChange` | `(at: number) => void` |  | Runs when it goes on or back. |
| `done` | `ReactNode` | `"All steps are done"` | What it says after the last step. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
