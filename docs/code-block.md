# Code Block

Highlighted code with a copy button.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/code-block-dark.png"><img src="../.github/media/code-block-light.png" alt="Code Block" width="560"></picture>

- The name of the file, and a button that copies
- Scrolls sideways, also with the keyboard
- Three sizes, and a height it stops at

## When to use it

- **Use it when:** People read code, or copy it.
- **Use something else when:** It is one short value. Use Clipboard.

## Usage

```tsx
"use client";

import { CodeBlock } from "kazi-ui";

<CodeBlock
  file="boats.ts"
  language="TypeScript"
  code={`export function nextBoat(times: string[], now: string) {
  return times.find((time) => time > now) ?? times[0];
}`}
/>
```

## Examples

### One command

Without a name, the button stands beside the code.

```tsx
<CodeBlock size="small" code="npm install kazi-ui" className="max-w-sm" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `code` | `string` | `""` | The code, as it is. |
| `file` | `ReactNode` |  | The name of the file, over it. |
| `language` | `string` |  | What kind of code it is, such as `TypeScript`. |
| `hideCopy` | `boolean` | `false` | Leaves out the button that copies it. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `maxHeight` | `string` |  | The most it is high, such as `20rem`. It scrolls after that. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

[Back to the docs](README.md)
