# Prompt Library

Saved prompts to search, preview and use.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/prompt-library-dark.png"><img src="../.github/media/prompt-library-light.png" alt="Prompt Library" width="560"></picture>

- Search, and only one category
- The ones that were used last stand first
- Shows what is left to fill in
- Two columns where there is room, one where there is not

## When to use it

- **Use it when:** People write the same kind of prompt again and again.
- **Use something else when:** There are three or four. Show them as buttons under the field.

## Usage

```tsx
"use client";

import { PromptLibrary } from "kazi-ui";

export function Example() {
  return (
    <PromptLibrary
      recent={["late"]}
      prompts={[
        {
          id: "late",
          title: "A boat is late",
          category: "Messages",
          text: "Write to everyone with a ticket for {{boat}}. It leaves {{minutes}} minutes late. Say sorry once.",
        },
        {
          id: "plan",
          title: "Plan a day out",
          category: "Trips",
          text: "Plan a day at {{pier}} for {{people}}. Start with the first boat.",
        },
        {
          id: "sign",
          title: "A sign for the pier",
          category: "Messages",
          text: "Write a sign of at most eight words about {{topic}}.",
        },
        {
          id: "sum",
          title: "Sum up the week",
          category: "Reports",
          text: "Sum up last week in five lines. Put what went wrong first.",
        },
      ]}
      onInsert={(text) => console.log(text)}
    />
  );
}
```

## Examples

### In a dialog

Without its own frame.

```tsx
<Dialog
  title="Prompts"
  size="large"
  trigger={<Button variant="soft">Prompts</Button>}
>
  <PromptLibrary
    variant="plain"
    height="12rem"
    prompts={[
      {
        id: "1",
        title: "Sum up the week",
        text: "Sum up last week in five lines.",
      },
      {
        id: "2",
        title: "Say no kindly",
        text: "Turn this down in two sentences.",
      },
    ]}
  />
</Dialog>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `prompts` | `readonly PromptTemplate[]` | `[]` | What people can start from. |
| `recent` | `readonly string[]` | `[]` | The ids of the ones that were used last. They stand first. |
| `onInsert` | `(text: string, prompt: PromptTemplate) => void` |  | Runs with the words when someone takes one. |
| `insertLabel` | `string` | `"Use this"` | What the button says. |
| `label` | `string` | `"Prompts"` | What it is, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or without one for inside a Dialog. |
| `height` | `string` | `"20rem"` | How high the list is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↑ ↓`: Go through the prompts
- `Home, End`: The first or the last

[Back to the docs](README.md)
