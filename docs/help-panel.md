# Help Panel

A help window with articles, search and a contact form.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/help-panel-dark.png"><img src="../.github/media/help-panel-light.png" alt="Help Panel" width="560"></picture>

- Articles to search and to read, without leaving the page
- A way to write to you, which keeps the words when sending fails
- In a corner of the page, or behind a button of yours
- The keyboard goes along from view to view

## When to use it

- **Use it when:** People get stuck, and the answer is known.
- **Use something else when:** One word needs explaining. Use Info Tip.

## Usage

```tsx
"use client";

import { HelpPanel } from "kazi-ui";

export function Example() {
  return (
    <HelpPanel
      articles={[
        {
          id: "late",
          title: "My boat is late",
          summary: "What you can do, and what you get back.",
          body: "Your ticket is good for the next boat. After an hour you get your money back.",
        },
        {
          id: "bike",
          title: "Taking a bicycle",
          summary: "It needs a ticket of its own.",
          body: "Buy it with yours. There is room for 12 on each boat.",
        },
        {
          id: "gate",
          title: "Where is my gate?",
          body: "It is on your ticket, and on the signs an hour before.",
        },
      ]}
      onStart={(text) => console.log(text)}
    />
  );
}
```

## Examples

### Only to read

Nobody can write from here.

```tsx
<HelpPanel
  label="How it works"
  articles={[
    {
      id: "one",
      title: "The first boat",
      body: "It leaves at 6:10 on every day of the week.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `articles` | `readonly Article[]` | `[]` | What people can read. |
| `label` | `string` | `"Help"` | What the button and the panel are called. |
| `place` | `"inline" \| "corner"` | `"inline"` | Where it stands: where you put it, or in the corner of the page. |
| `onStart` | `(text: string) => void \| Promise<unknown>` |  | Runs with what someone wrote. With a promise it waits, and keeps the words when that fails. Without it, nobody can write. |
| `sentNote` | `ReactNode` | `"Thank you. We write back by email."` | What it says once a message is sent. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `className` | `string` |  | Your own classes for the panel. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Esc`: Close it
- `Tab`: Through what is in it

[Back to the docs](README.md)
