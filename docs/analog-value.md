# Analog Value

A reading on its scale, with its normal range, its limits and what was asked for.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/analog-value-dark.png"><img src="../.github/media/analog-value-light.png" alt="Analog Value" width="560"></picture>

- The normal range, up to four limits and the setpoint on one scale
- Gray while all is well. Amber or red only past a limit, always with a shape and a word
- Lying down, or standing up for a row of readings
- Says so when there is no reading
- Screen readers hear the reading, its state and what was asked for

## When to use it

- **Use it when:** People watch a number that has to stay between limits.
- **Use something else when:** It only has a least and a most. Use a Gauge or a Meter Group.

## Usage

```tsx
import { AnalogValue } from "kazi-ui";

export function Example() {
  return (
    <AnalogValue
      label="Bearing temperature"
      unit="°C"
      value={71}
      min={20}
      max={110}
      normal={[45, 75]}
      limits={{ low: 35, high: 85, highHigh: 95 }}
      setpoint={65}
    />
  );
}
```

## Examples

### Past a limit

The mark has a shape of its own for each kind of trouble, so the color is not needed.

```tsx
<AnalogValue
  label="Bearing temperature"
  unit="°C"
  value={88}
  min={20}
  max={110}
  normal={[45, 75]}
  limits={{ high: 85, highHigh: 95 }}
/>
<AnalogValue
  label="Oil pressure"
  unit="bar"
  value={0.8}
  max={6}
  normal={[2, 4]}
  limits={{ lowLow: 1, low: 1.8 }}
/>
<AnalogValue
  label="Flow"
  unit="m³/h"
  value={null}
  max={40}
  normal={[12, 30]}
/>
```

### Standing up

Side by side, one that is off its normal range stands out at once.

```tsx
<div className="flex flex-wrap justify-center gap-8">
  <AnalogValue
    upright
    label="Pump 1"
    unit="°C"
    value={62}
    min={20}
    max={110}
    normal={[45, 75]}
    limits={{ high: 85 }}
  />
  <AnalogValue
    upright
    label="Pump 2"
    unit="°C"
    value={64}
    min={20}
    max={110}
    normal={[45, 75]}
    limits={{ high: 85 }}
  />
  <AnalogValue
    upright
    label="Pump 3"
    unit="°C"
    value={91}
    min={20}
    max={110}
    normal={[45, 75]}
    limits={{ high: 85 }}
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number \| null` | `null` | The reading. `null` is no reading. |
| `min` | `number` | `0` | The least the scale shows. |
| `max` | `number` | `100` | The most the scale shows. |
| `label` | `string` | `"Reading"` | What it measures. |
| `unit` | `string` | `""` | What it is counted in, such as `°C`. |
| `normal` | `readonly [number, number]` |  | From where to where it is normal. |
| `limits` | `Limits` | `{}` | Where it stops being normal. |
| `setpoint` | `number` |  | What was asked for. |
| `format` | `(value: number) => string` | `plain` | Writes a number. |
| `upright` | `boolean` | `false` | Stands up, for a row of readings side by side. |
| `height` | `number` | `160` | How long the scale is when it stands up, in pixels. |
| `words` | `Partial<Record<LimitState, string>>` |  | What the states are called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
