# Breaker Panel

The circuits of a panel, side by side, with what each one carries.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/breaker-panel-dark.png"><img src="../.github/media/breaker-panel-light.png" alt="Breaker Panel" width="560"></picture>

- Two columns with the numbers people know from the door
- A main breaker that switches everything
- Breakers of two or three poles
- Levers that point to the middle when they are on
- Amber near the limit, red over it
- One that went off by itself says so
- Only to look at, with one prop

## When to use it

- **Use it when:** People switch circuits, or look for the one that is full.
- **Use something else when:** It is a setting in an app. Use a Switch.

## Usage

```tsx
import { BreakerPanel } from "kazi-ui";

export function Example() {
  return (
    <BreakerPanel
      mainAmps={100}
      title="Pier house"
      defaultOff={["heat"]}
      circuits={[
        { id: "kitchen", name: "Kitchen", amps: 20, load: 17.2 },
        { id: "lights", name: "Lights", amps: 10, load: 3.1 },
        { id: "heat", name: "Heating", amps: 16, load: 12 },
        { id: "office", name: "Office", amps: 16, load: 6.4 },
        { id: "pump", name: "Bilge pump", amps: 16, tripped: true },
        { id: "charge", name: "Boat charger", amps: 32, load: 21, poles: 2 },
        { id: "stove", name: "Stove", amps: 25, load: 9.4, poles: 2 },
      ]}
    />
  );
}
```

## Examples

### Only to look at

Nobody can switch, and there are no loads.

```tsx
<BreakerPanel
  readOnly
  title="Workshop"
  circuits={[
    { id: "a", name: "Saw", amps: 20 },
    { id: "b", name: "Lights", amps: 10 },
    { id: "c", name: "Sockets", amps: 16 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Breaker panel"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `circuits` | `readonly PanelCircuit[]` | `[]` | The circuits, by number. The odd ones are on the left. |
| `mainAmps` | `number` |  | What the main breaker lets through, in amperes. It is drawn on top, and switches everything. |
| `off` | `readonly string[]` |  | The ones that are off, when you keep that yourself. The main breaker is `main`. |
| `defaultOff` | `readonly string[]` | `[]` | The ones that are off at the start. |
| `onOffChange` | `(off: string[]) => void` |  | Runs with the ones that are off, after each change. |
| `readOnly` | `boolean` | `false` | Shows it, and lets nobody switch. |
| `empty` | `ReactNode` | `"No circuits"` | What it says without circuits. |
| `labels` | `Partial<typeof words>` |  | The words on it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Space, Enter`: Switch a circuit

[Back to the docs](README.md)
