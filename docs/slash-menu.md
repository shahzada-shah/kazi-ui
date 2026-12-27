# Slash Menu

A menu of commands that opens when people type a slash.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/slash-menu-dark.png"><img src="../.github/media/slash-menu-light.png" alt="Slash Menu" width="560"></picture>

- Opens at the cursor, in Input, Textarea, Prompt Composer and Editor
- Gets shorter with every letter, and finds other words too
- Groups with a heading, icons and quiet words at the end
- Writes something for people, or runs something in your app
- An address such as /docs/start does not open it

## When to use it

- **Use it when:** People write, and should not have to leave the keys to do more.
- **Use something else when:** It should open anywhere on the page. Use Command Palette.

## Usage

```tsx
"use client";

import { SlashMenu, Textarea } from "kazi-ui";
import { CalendarIcon, HashIcon, ImageIcon, ListIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <SlashMenu
      commands={[
        { label: "Heading", icon: <HashIcon />, group: "Write", insert: "# " },
        { label: "List", icon: <ListIcon />, group: "Write", insert: "- " },
        {
          label: "Date",
          icon: <CalendarIcon />,
          group: "Add",
          insert: "June 24",
        },
        {
          label: "Picture",
          icon: <ImageIcon />,
          group: "Add",
          words: ["photo"],
          onSelect: () => console.log("Pick a picture"),
        },
      ]}
    >
      <Textarea label="Note" rows={4} placeholder="Type / for more" />
    </SlashMenu>
  );
}
```

## Examples

### In a prompt

Enter takes the command, and does not send.

```tsx
<SlashMenu
  commands={[
    { label: "Sum up", insert: "Sum this up: ", hint: "Short" },
    { label: "Translate", insert: "Translate to German: " },
    { label: "Check", insert: "Check this for mistakes: " },
  ]}
>
  <PromptComposer placeholder="Ask, or type /" />
</SlashMenu>
```

### In an editor

It stays at the cursor, on any line.

```tsx
<SlashMenu
  commands={[
    { label: "Greeting", insert: "Dear all," },
    { label: "Signature", insert: "Noor, Harbor Lines" },
  ]}
>
  <Editor label="Letter" defaultValue="<p>Type a slash on a new line.</p>" />
</SlashMenu>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `commands` | `readonly Command[]` | `[]` | What it offers, in order. Those of one group stand together. |
| `sign` | `string` | `"/"` | The sign that opens it. |
| `onCommand` | `(command: Command) => void` |  | Runs with the one that was picked. |
| `empty` | `string` | `"Nothing fits that"` | What the list says when nothing fits. |
| `label` | `string` | `"Commands"` | What the list is, for screen readers. |
| `children` | `ReactNode` |  | The field: an Input, a Textarea, a Prompt Composer or an Editor. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `/`: Open it
- `↑  ↓`: Another command
- `Enter, Tab`: Take it
- `Escape`: Close it, and keep the slash

[Back to the docs](README.md)
