# Terminal

Commands and their output, with a copy button.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/terminal-dark.png"><img src="../.github/media/terminal-light.png" alt="Terminal" width="560"></picture>

- Writes an npm command the way pnpm, yarn and bun do
- Copies the commands, without the sign before them
- What went wrong is red, and says so in words
- Scrolls inside itself on a phone

## When to use it

- **Use it when:** People run something on their own computer, or see what ran.
- **Use something else when:** You show the code of a file. Use Code Block.

## Usage

```tsx
import { Terminal } from "kazi-ui";

export function Example() {
  return (
    <Terminal managers entries="npm install kazi-ui" />
  );
}
```

## Examples

### With what came back

Only the commands are copied.

```tsx
<Terminal
  entries={[
    { command: "npm run piers", output: "north  12 boats\nwest    8 boats" },
    {
      command: "npm run piers -- south",
      output: "There is no pier with this name",
      failed: true,
    },
  ]}
/>
```

### Two managers

Name the ones you support.

```tsx
<Terminal
  managers={["pnpm", "npm"]}
  entries={["npm install", "npm run dev"]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `entries` | `string \| readonly (string \| Entry)[]` | `[]` | What was typed and what came back, in order. A text is one command. |
| `managers` | `boolean \| readonly PackageManager[]` | `false` | Adds a tab for each package manager, and writes the npm commands the way each of them does. |
| `manager` | `"npm" \| "pnpm" \| "yarn" \| "bun"` |  | The package manager that is picked, when you keep it yourself. |
| `defaultManager` | `"npm" \| "pnpm" \| "yarn" \| "bun"` |  | The one that is picked at the start. |
| `onManagerChange` | `(manager: PackageManager) => void` |  | Called when another one is picked. |
| `title` | `string` | `"Terminal"` | What stands over it, in place of the word Terminal. |
| `prompt` | `string` | `"$"` | What stands before a command. It is not copied. |
| `hideCopy` | `boolean` | `false` | Leaves out the button that copies the commands. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `maxHeight` | `string` |  | The most it is high, such as `20rem`. It scrolls after that. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

## Keyboard

- `← →`: Another package manager

[Back to the docs](README.md)
