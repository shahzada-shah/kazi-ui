# Connection Picker

A catalog of apps to connect.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/connection-picker-dark.png"><img src="../.github/media/connection-picker-light.png" alt="Connection Picker" width="560"></picture>

- Finds one by its name or by what it brings
- Says in words what is connected, and as whom
- Waits for your server, and says when it failed
- Asks before it disconnects

## When to use it

- **Use it when:** Your app works with accounts people have elsewhere.
- **Use something else when:** An assistant uses tools from a server. Use Tool Connections.

## Usage

```tsx
"use client";

import { ConnectionPicker } from "kazi-ui";

export function Example() {
  return (
    <ConnectionPicker
      services={[
        {
          id: "calendar",
          name: "Calendar",
          description: "Puts your boats between your meetings.",
          connected: true,
          account: "ines@example.com",
        },
        {
          id: "mail",
          name: "Mail",
          description: "Reads tickets from your inbox.",
        },
        { id: "maps", name: "Maps", description: "Shows the way to the pier." },
      ]}
      onConnect={(id) => console.log(id)}
      onDisconnect={(id) => console.log(id)}
    />
  );
}
```

## Examples

### Without the search

For a handful of them.

```tsx
<ConnectionPicker
  hideSearch
  title="Where do you keep files?"
  services={[
    { id: "disk", name: "Disk" },
    { id: "cloud", name: "Cloud folder" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Connections"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `services` | `readonly Service[]` | `[]` | What can be connected. |
| `onConnect` | `(id: string) => void \| Promise<unknown>` |  | Runs when people want to connect one. With a promise it waits. |
| `onDisconnect` | `(id: string) => void \| Promise<unknown>` |  | Runs when people take a connection away. |
| `hideSearch` | `boolean` | `false` | Leaves out the search. |
| `maxHeight` | `string` | `"28rem"` | The most it is high, such as `24rem`. It scrolls after that. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
