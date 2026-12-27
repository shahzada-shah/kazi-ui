# Tool Connections

The servers an assistant gets its tools from, with a switch per tool.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tool-connections-dark.png"><img src="../.github/media/tool-connections-light.png" alt="Tool Connections" width="560"></picture>

- A switch for each server, and for each tool
- Says in words whether it can be reached, and why not
- Try again when it failed
- Counts the tools that are on

## When to use it

- **Use it when:** An assistant uses tools from several places.
- **Use something else when:** People connect their accounts. Use Connection Picker.

## Usage

```tsx
"use client";

import { ToolConnections } from "kazi-ui";

export function Example() {
  return (
    <ToolConnections
      defaultOpen={["harbor"]}
      servers={[
        {
          id: "harbor",
          name: "Harbor",
          address: "https://tools.example.com/harbor",
          tools: [
            { name: "find_boats", description: "Looks up when boats leave." },
            { name: "sell_ticket", description: "Sells one, and sends it." },
          ],
        },
        {
          id: "files",
          name: "Files",
          address: "npx files-server ./docs",
          status: "failed",
          reason: "It stopped after it started.",
          tools: [{ name: "read_file" }],
        },
      ]}
      onReconnect={(id) => console.log(id)}
      onOffChange={(off) => console.log(off)}
    />
  );
}
```

## Examples

### Some of it off

What is off stays in view.

```tsx
<ToolConnections
  title="For this chat"
  defaultOff={["mail", "maps/draw_route"]}
  servers={[
    {
      id: "maps",
      name: "Maps",
      tools: [{ name: "find_place" }, { name: "draw_route" }],
    },
    { id: "mail", name: "Mail", tools: [{ name: "read_mail" }] },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Tools"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `servers` | `readonly ToolServer<Tool>[]` | `[]` | Where the tools come from. |
| `off` | `readonly string[]` |  | What is switched off, when you keep it yourself: the id of a server, or `server/tool`. |
| `defaultOff` | `readonly string[]` | `[]` | What is switched off at the start. |
| `onOffChange` | `(off: readonly string[]) => void` |  | Runs with what is switched off. |
| `onReconnect` | `(id: string) => void \| Promise<unknown>` |  | Tries to reach one again. Adds the button for it to what failed. |
| `defaultOpen` | `readonly string[]` | `[]` | The ids that are open at the start. |
| `action` | `ReactNode` |  | Something to do, such as a Button that adds one. |
| `empty` | `ReactNode` | `"No tools yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
