# Toggle Button Group

A row of short options. Pick one or several.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/toggle-button-group-dark.png"><img src="../.github/media/toggle-button-group-light.png" alt="Toggle Button Group" width="560"></picture>

- Pick one, or pick several, with a most if you like
- A mark that slides, and picks that join when they touch
- Icons, words or both, side by side or under each other
- Works in a form, and fills the width

## When to use it

- **Use it when:** There are two to five short choices and seeing all of them helps: a view, an alignment, a text style, monthly or yearly.
- **Use something else when:** There are more than five, or the words are long. Use Dropdown. If each button does something and nothing stays picked, use Button Group.

## Usage

```tsx
"use client";

import { useState } from "react";
import { ToggleButtonGroup } from "kazi-ui";

export function Example() {
  const [view, setView] = useState<string | null>("Week");

  return (
    <ToggleButtonGroup
      label="View"
      items={["Day", "Week", "Month"]}
      value={view}
      onValueChange={setView}
    />
  );
}
```

## Examples

### Plain words

One is always picked. Add clearable to let people pick none.

```tsx
<ToggleButtonGroup
  label="Range"
  items={["Day", "Week", "Month"]}
  defaultValue="Week"
/>
```

### Several at once

With iconOnly, the labels are still there for screen readers.

```tsx
<ToggleButtonGroup
  mode="multiple"
  label="Text style"
  iconOnly
  items={[
    { value: "bold", label: "Bold", icon: <BoldIcon /> },
    { value: "italic", label: "Italic", icon: <ItalicIcon /> },
    { value: "underline", label: "Underline", icon: <UnderlineIcon /> },
  ]}
  defaultValue={["bold"]}
/>
```

### In a form

Stretch shares the width equally. With a name, the value is sent along.

```tsx
<ToggleButtonGroup
  stretch
  label="Pay"
  name="pay"
  items={["Monthly", "Yearly"]}
  defaultValue="Yearly"
/>
```

### Built-in looks

A solid mark for when the choice is the main thing.

```tsx
<ToggleButtonGroup fill="solid" items={["S", "M", "L"]} defaultValue="M" />
<ToggleButtonGroup
  corners="square"
  variant="outline"
  items={["S", "M", "L"]}
  defaultValue="M"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What is being chosen, for screen readers. |
| `items` | `readonly (string \| ToggleItem)[]` |  | The choices: plain words, or items with an icon. |
| `mode` | `"single" \| "multiple"` |  | Pick one, or pick several. |
| `value` | `ToggleValue<Mode>` |  | What is picked, by value. A list in multiple mode. |
| `defaultValue` | `ToggleValue<Mode>` |  | What is picked at the start, when you do not keep the value yourself. |
| `onValueChange` | `(value: ToggleValue<Mode>) => void` |  | Runs on every change. |
| `iconOnly` | `boolean` | `false` | Shows only the icons. The labels are still read out. |
| `clearable` | `boolean` | `false` | Lets people press the picked one again to pick nothing. Several can always be emptied. |
| `max` | `number` |  | The most that can be picked in multiple mode. |
| `variant` | `"soft" \| "outline" \| "quiet"` | `"soft"` | The surface they share. |
| `fill` | `"soft" \| "solid"` | `"soft"` | How a picked one stands out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `vertical` | `boolean` | `false` | Puts them under each other. |
| `stretch` | `boolean` | `false` | Makes them share the full width equally. |
| `name` | `string` |  | The name of the value in a form. In multiple mode it is sent once for each. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: Move to the next one. When picking one, that picks it
- `Home End`: Go to the first or the last
- `Enter Space`: Turn it on or off, when picking several
- `Tab`: Leave the group

[Back to the docs](README.md)
