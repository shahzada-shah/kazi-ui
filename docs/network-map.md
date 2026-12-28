# Network Map

Devices in their zones, and the state of each connection.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/network-map-dark.png"><img src="../.github/media/network-map-light.png" alt="Network Map" width="560"></picture>

- Zones from top to bottom, each with its devices
- Live, standby, idle, down and no data, each with a line of its own
- Press a device, and only its connections stay
- Screen readers hear what each device is connected to
- Scrolls sideways on a phone

## When to use it

- **Use it when:** Someone has to see what is cut off when a connection goes down.
- **Use something else when:** It shows steps and not places. Use a Workflow Graph.

## Usage

```tsx
import { NetworkMap, type NetworkLink } from "kazi-ui";
import { MonitorIcon, ServerIcon } from "kazi-ui/icons";

export function Example() {
  const zones = [
    {
      id: "office",
      name: "Office",
      nodes: [
        {
          id: "reports",
          name: "Reports",
          detail: "10.0.1.20",
          icon: <MonitorIcon />,
        },
      ],
    },
    {
      id: "control",
      name: "Control room",
      nodes: [
        {
          id: "main",
          name: "Server A",
          detail: "10.0.2.10",
          icon: <ServerIcon />,
        },
        {
          id: "spare",
          name: "Server B",
          detail: "10.0.2.11",
          icon: <ServerIcon />,
        },
      ],
    },
    {
      id: "floor",
      name: "Floor",
      nodes: [
        { id: "line1", name: "Line 1", detail: "10.0.3.31" },
        { id: "line2", name: "Line 2", detail: "10.0.3.32" },
        { id: "line3", name: "Line 3", down: true },
      ],
    },
  ];
  const links: NetworkLink[] = [
    { from: "reports", to: "main" },
    { from: "main", to: "spare", state: "idle" },
    { from: "main", to: "line1" },
    { from: "main", to: "line2" },
    { from: "main", to: "line3", state: "down" },
    { from: "spare", to: "line2", state: "standby" },
  ];

  return (
    <NetworkMap label="Plant network" zones={zones} links={links} />
  );
}
```

## Examples

### Without the legend

For a corner of a page that shows several.

```tsx
<NetworkMap
  hideLegend
  zones={[
    { id: "a", name: "Gateway", nodes: [{ id: "gate", name: "Gateway" }] },
    {
      id: "b",
      name: "Sensors",
      nodes: [
        { id: "one", name: "Door" },
        { id: "two", name: "Window" },
      ],
    },
  ]}
  links={[
    { from: "gate", to: "one" },
    { from: "gate", to: "two", state: "unknown" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `zones` | `readonly NetworkZone[]` | `[]` | The zones, from the top. |
| `links` | `readonly NetworkLink[]` | `[]` | What is connected to what. |
| `label` | `string` | `"Network"` | What it is, for screen readers. |
| `onPick` | `(id: string \| null) => void` |  | Runs with the id of the one that is picked, or null. |
| `hideLegend` | `boolean` | `false` | Leaves out what the kinds of line mean. |
| `words` | `Partial<Record<LinkState, string>>` |  | What the states of a link are called. |
| `empty` | `ReactNode` | `"Nothing connected"` | What it says without zones. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
