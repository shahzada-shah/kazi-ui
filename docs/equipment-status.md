# Equipment Status

What a machine is doing, told by a shape and a word.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/equipment-status-dark.png"><img src="../.github/media/equipment-status-light.png" alt="Equipment Status" width="560"></picture>

- Running, starting, stopped, on hold, fault, in service and no data
- Seven marks that can be told apart without color
- Red only for a fault
- The mark on its own, for a table or a map
- A change is read out

## When to use it

- **Use it when:** Someone looks over many machines and has to find the one that is not running.
- **Use something else when:** It is about a person or a service online. Use Presence or Uptime Bars.

## Usage

```tsx
import { EquipmentStatus } from "kazi-ui";

export function Example() {
  return (
    <EquipmentStatus
      label="Pump 2"
      state="running"
      detail="1,480 rpm since 06:12"
    />
  );
}
```

## Examples

### All seven

Print them in black and white, and they still differ.

```tsx
<div className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
  <EquipmentStatus label="Pump 1" state="running" />
  <EquipmentStatus label="Pump 2" state="starting" />
  <EquipmentStatus label="Pump 3" state="stopped" />
  <EquipmentStatus label="Fan 1" state="held" />
  <EquipmentStatus label="Fan 2" state="fault" />
  <EquipmentStatus label="Mixer" state="service" />
  <EquipmentStatus label="Valve 7" state="unknown" />
</div>
```

### Only the mark

A screen reader still hears the name and the state.

```tsx
<div className="flex gap-3">
  <EquipmentStatus markOnly size="large" label="Pump 1" state="running" />
  <EquipmentStatus markOnly size="large" label="Pump 2" state="fault" />
  <EquipmentStatus markOnly size="large" label="Pump 3" state="stopped" />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `state` | `"running" \| "starting" \| "stopped" \| "held" \| "fault" \| "service" \| "unknown"` | `"unknown"` | What it is doing. |
| `label` | `string` | `"Equipment"` | What it is, such as `Pump 2`. |
| `detail` | `ReactNode` |  | A quieter line under it, such as why it stopped. |
| `words` | `Partial<Record<EquipmentState, string>>` |  | What the states are called. |
| `markOnly` | `boolean` | `false` | Only the mark is drawn. A screen reader still hears the words. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
