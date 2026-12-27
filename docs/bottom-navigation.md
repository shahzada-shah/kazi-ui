# Bottom Navigation

A tab bar for phones.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/bottom-navigation-dark.png"><img src="../.github/media/bottom-navigation-light.png" alt="Bottom Navigation" width="560"></picture>

- Three to five places with an icon and a word
- Another icon for the page people are on
- Links or buttons
- Keeps clear of the bar at the bottom of a phone
- Across the whole width, or floating above the edge

## When to use it

- **Use it when:** People use the app on a phone and go between a few places all the time.
- **Use something else when:** It is a wide screen. Use Navbar or Sidebar.

## Usage

```tsx
import { BottomNavigation } from "kazi-ui";
import { HomeIcon, MapIcon, TagIcon, UserIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <BottomNavigation
      placement="inline"
      items={[
        {
          label: "Home",
          href: "#home",
          icon: <HomeIcon />,
          currentIcon: <HomeIcon variant="solid" />,
          current: true,
        },
        { label: "Trips", href: "#trips", icon: <MapIcon /> },
        { label: "Tickets", href: "#tickets", icon: <TagIcon /> },
        { label: "You", href: "#you", icon: <UserIcon /> },
      ]}
    />
  );
}
```

## Examples

### Floating

Without words, for places everyone knows.

```tsx
<BottomNavigation
  placement="inline"
  variant="float"
  hideLabels
  items={[
    { label: "Home", href: "#home", icon: <HomeIcon /> },
    { label: "Search", href: "#search", icon: <SearchIcon />, current: true },
    { label: "Saved", href: "#saved", icon: <BookmarkIcon /> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly BottomNavigationItem[]` | `[]` | Three to five places. |
| `placement` | `"fixed" \| "inline"` | `"fixed"` | Stays at the bottom of the screen, or where you put it. |
| `variant` | `"bar" \| "float"` | `"bar"` | Across the whole width, or a bar that floats a little above the edge. |
| `hideLabels` | `boolean` | `false` | Shows the words under the icons. A screen reader always reads them. |
| `label` | `string` | `"Main"` | What it leads through, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Tab`: Go to the next place
- `Enter`: Go there

[Back to the docs](README.md)
