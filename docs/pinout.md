# Pinout

A chip or a header with its pins, their numbers and what each one does.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pinout-dark.png"><img src="../.github/media/pinout-light.png" alt="Pinout" width="560"></picture>

- Counts the way chips do: down the left, and up the right
- Headers count from side to side
- A small sign for power, ground, in and out
- Point at a pin, or press it, for its note
- Press a kind to find all of its pins

## When to use it

- **Use it when:** People wire something up from your page.
- **Use something else when:** The chip has a hundred pins on four sides. Link to its data sheet.

## Usage

```tsx
import { Pinout } from "kazi-ui";

export function Example() {
  return (
    <Pinout
      name="NE555"
      pins={[
        { name: "GND", kind: "ground", note: "The zero of everything else." },
        { name: "TRIG", kind: "input", note: "Starts the timer when it falls under a third of VCC." },
        { name: "OUT", kind: "output", note: "High while the timer runs." },
        { name: "RESET", kind: "input", note: "Stops the timer when it is low." },
        {
          name: "CTRL",
          kind: "input",
          note: "Moves the levels. Put 10 nF to ground when it is not used.",
        },
        { name: "THR", kind: "input", note: "Ends the timer above two thirds of VCC." },
        { name: "DIS", kind: "output", note: "Empties the capacitor." },
        { name: "VCC", kind: "power", note: "4.5 V to 16 V." },
      ]}
    />
  );
}
```

## Examples

### A header

Odd pins on one side, even pins on the other.

```tsx
<Pinout
  layout="header"
  defaultPin={3}
  pins={[
    { name: "3V3", kind: "power" },
    { name: "5V", kind: "power" },
    { name: "SDA", kind: "both", note: "Data for I²C." },
    { name: "5V", kind: "power" },
    { name: "SCL", kind: "both", note: "Clock for I²C." },
    { name: "GND", kind: "ground" },
    { name: "GPIO4", kind: "both" },
    { name: "TXD", kind: "output" },
    { name: "GND", kind: "ground" },
    { name: "RXD", kind: "input" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `pins` | `readonly Pin[]` | `[]` | The pins, from number 1. |
| `name` | `string` |  | What stands on the chip. |
| `layout` | `"chip" \| "header"` | `"chip"` | A chip counts down the left side and up the right. A header counts from side to side. |
| `defaultPin` | `number` |  | The number of the pin that is chosen at the start. |
| `onPinPress` | `(pin: number) => void` |  | Runs with the number of a pin someone pressed. |
| `labels` | `Partial<Record<PinKind, string>>` |  | What the kinds are called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go from pin to pin
- `Enter, Space`: Keep a pin chosen

[Back to the docs](README.md)
