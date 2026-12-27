# Agent Settings

Model, temperature, instructions and tools of an agent.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/agent-settings-dark.png"><img src="../.github/media/agent-settings-light.png" alt="Agent Settings" width="560"></picture>

- The model, the temperature, the instructions and the tools
- Save waits for your app, and says when that failed
- Reset goes back to what you say is normal
- Save is only there when something changed
- All tools on or off with one switch

## When to use it

- **Use it when:** People set up an assistant of their own.
- **Use something else when:** They only choose the model for one message. Use Model Picker.

## Usage

```tsx
"use client";

import { AgentSettings } from "kazi-ui";

export function Example() {
  return (
    <AgentSettings
      onSave={() => new Promise((done) => setTimeout(done, 900))}
      models={[
        { label: "Harbor Large", hint: "For hard questions" },
        { label: "Harbor Small", hint: "Quick and cheap" },
      ]}
      tools={[
        { id: "web", name: "Web search" },
        { id: "files", name: "Files" },
        { id: "mail", name: "Mail" },
      ]}
      value={{
        model: "Harbor Large",
        temperature: 0.4,
        prompt: "You help people on the ferry. Answer in one or two sentences.",
        tools: ["web", "files"],
      }}
    />
  );
}
```

## Examples

### Only the words

What you leave out does not show.

```tsx
<AgentSettings
  title="Answers"
  value={{ prompt: "Be short." }}
  defaults={{ prompt: "" }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` | `"outline"` | A panel with a line around it, or without one for inside a Dialog. |
| `models` | `readonly ModelChoice[]` | `[]` | The models to choose from. |
| `tools` | `readonly AgentTool[]` |  | The tools there are. |
| `value` | `Partial<AgentSettingsValue>` |  | What is saved. The form starts with it, and shows it again when it changes. |
| `defaults` | `Partial<AgentSettingsValue>` |  | What Reset goes back to. Left out, it is what was there at first. |
| `onSave` | `(value: AgentSettingsValue) => void \| Promise<unknown>` |  | Runs with everything on Save. With a promise it waits, and says when that failed. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
