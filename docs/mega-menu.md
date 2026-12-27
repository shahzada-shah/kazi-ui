# Mega Menu

A wide menu with links in columns.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/mega-menu-dark.png"><img src="../.github/media/mega-menu-light.png" alt="Mega Menu" width="560"></picture>

- Groups beside each other, and under each other on a phone
- An icon and a line of help for each link
- A line across the bottom for one more thing
- Arrow keys through all of it
- Stands alone, or in a Navbar

## When to use it

- **Use it when:** A site has many pages, and seeing them side by side helps people choose.
- **Use something else when:** There are fewer than eight links. Use Dropdown.

## Usage

```tsx
import { MegaMenu } from "kazi-ui";
import { ClockIcon, MapIcon, TagIcon, UsersIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <MegaMenu
      label="Products"
      variant="soft"
      groups={[
        {
          label: "Travel",
          items: [
            {
              label: "Tickets",
              hint: "One trip or a whole month",
              href: "#tickets",
              icon: <TagIcon />,
            },
            {
              label: "Groups",
              hint: "Ten people or more",
              href: "#groups",
              icon: <UsersIcon />,
            },
          ],
        },
        {
          label: "Plan",
          items: [
            {
              label: "Map",
              hint: "Every pier and line",
              href: "#map",
              icon: <MapIcon />,
            },
            {
              label: "Times",
              hint: "Today and later",
              href: "#times",
              icon: <ClockIcon />,
            },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### With one more thing

For what does not belong to a group.

```tsx
<MegaMenu
  label="Help"
  variant="outline"
  groups={[
    {
      items: [
        { label: "Questions", href: "#questions" },
        { label: "Lost things", href: "#lost" },
      ],
    },
  ]}
  footer={<TextLink href="#contact">Write to us</TextLink>}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Menu"` | What the button says. |
| `groups` | `readonly MegaMenuGroup[]` | `[]` | The links, each group in a column of its own. |
| `footer` | `ReactNode` |  | Under the links, across the whole panel. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"quiet"` | How much the button stands out. |
| `size` | `"small" \| "medium" \| "large"` | `"small"` | How large it is. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | The edge the panel lines up with. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `className` | `string` |  | Your own classes for the panel. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Enter`: Open or close it
- `↓`: Open it and go to the first link
- `↑ ↓ ← →`: Move through the links
- `Home, End`: To the first and the last
- `Esc`: Close it and go back to the button

[Back to the docs](README.md)
