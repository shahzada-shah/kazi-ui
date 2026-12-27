# Command Palette

Search for any page or action, opened with ⌘K.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/command-palette-dark.png"><img src="../.github/media/command-palette-light.png" alt="Command Palette" width="560"></picture>

- Opens with a press, or with Command or Control and a letter
- Finds a command by its name or by other words for it
- Groups, icons, the keys that do the same, and links
- Arrow keys, Home, End and Enter, while the focus stays in the field
- Escape closes it and gives the focus back

## When to use it

- **Use it when:** An app has many places and actions, and people come back to it every day.
- **Use something else when:** There are a few actions in one place. Use Dropdown.

## Usage

```tsx
import { Button, CommandPalette } from "kazi-ui";
import {
  InboxIcon,
  LinkIcon,
  MapIcon,
  PlusIcon,
  SearchIcon,
} from "kazi-ui/icons";

export function Example() {
  return (
    <CommandPalette
      trigger={
        <Button variant="outline" icon={<SearchIcon />} detail="⌘K">
          Find anything
        </Button>
      }
      items={[
        {
          heading: "Go to",
          items: [
            { label: "Trips", icon: <MapIcon />, keys: "G T" },
            { label: "Messages", icon: <InboxIcon />, keys: "G M" },
          ],
        },
        {
          heading: "Do",
          items: [
            {
              label: "Book a trip",
              icon: <PlusIcon />,
              keys: "⌘N",
              keywords: ["new", "ticket"],
            },
            { label: "Copy the address", icon: <LinkIcon /> },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### Not now

A command that cannot run says why. It can be read, not pressed.

```tsx
<CommandPalette
  shortcut="j"
  trigger={<Button variant="soft">Open with ⌘J</Button>}
  items={[
    { label: "Print the ticket", disabled: "Book a trip first" },
    { label: "Cancel the trip", danger: true },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly (CommandItem \| CommandGroup)[]` | `[]` | What can be done: commands, or groups of them. |
| `trigger` | `ReactElement` |  | What opens it, besides the keys. |
| `shortcut` | `string \| false` | `"k"` | The letter that opens it, together with Command or Control. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `onAction` | `(value: string) => void` |  | Runs with the value of the command someone chose. |
| `label` | `string` | `"Commands"` | What it is, for screen readers. |
| `placeholder` | `string` | `"What do you want to do?"` | What the empty field says. |
| `empty` | `string` | `"Nothing fits that"` | What it says when nothing fits. |
| `note` | `ReactNode` |  | A few quiet words at the foot. |
| `className` | `string` |  | Your own classes for the panel. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Command + K`: Opens and closes it
- `Up, Down`: Goes through the commands
- `Enter`: Runs the one that is marked
- `Escape`: Closes it

[Back to the docs](README.md)
