# Navbar

The bar across the top of a site, with a logo, links and actions.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/navbar-dark.png"><img src="../.github/media/navbar-light.png" alt="Navbar" width="560"></picture>

- A logo, links, and a button at the end
- Marks the page people are on
- On a small screen the links move into a menu
- A line, a bar of its own, one with round ends that is as wide as what is in it, or nothing around it
- Stays at the top, and shows its line only once something is under it
- One line of news over it
- A button for your search, or a field
- Holds a Mega Menu in place of a link

## When to use it

- **Use it when:** A site or an app has a few main places.
- **Use something else when:** There are more than six or seven. Use Sidebar.

## Usage

```tsx
import { Button, Navbar } from "kazi-ui";

export function Example() {
  return (
    <Navbar
      logo="Harbor"
      items={[
        { label: "Trips", href: "#trips", current: true },
        { label: "Tickets", href: "#tickets" },
        { label: "Help", href: "#help" },
      ]}
      actions={<Button size="small">Sign in</Button>}
    />
  );
}
```

## Examples

### With a Mega Menu

Put it in place of a link.

```tsx
<Navbar
  variant="card"
  logo="Harbor"
  items={[
    {
      label: "Trips",
      content: (
        <MegaMenu
          label="Trips"
          groups={[
            {
              label: "By place",
              items: [
                { label: "North pier", href: "#north" },
                { label: "Old town", href: "#old" },
              ],
            },
            {
              label: "By time",
              items: [
                { label: "Early", href: "#early" },
                { label: "At night", href: "#night" },
              ],
            },
          ]}
        />
      ),
    },
    { label: "Tickets", href: "#tickets" },
  ]}
/>
```

### Floating, with a search

As wide as what is in it. The button opens a Command Palette.

```tsx
<Navbar
  variant="floating"
  logo="Harbor"
  items={[
    { label: "Trips", href: "#trips", current: true },
    { label: "Tickets", href: "#tickets" },
  ]}
  onSearch={openPalette}
  searchKeys="⌘K"
  actions={<Button size="small">Sign in</Button>}
/>
```

### At the top, with news over it

Scroll down. The news goes, the bar stays, and then its line comes.

```tsx
<Navbar
  sticky
  announcement={
    <>
      Night boats are back. <TextLink href="#night">See the times</TextLink>
    </>
  }
  logo="Harbor"
  items={[
    { label: "Trips", href: "#trips" },
    { label: "Tickets", href: "#tickets" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `logo` | `ReactNode` |  | Whose page it is: a logo or a name, most often a link home. |
| `items` | `readonly NavbarItem[]` | `[]` | The places it leads to. On a small screen they move into a menu. |
| `actions` | `ReactNode` |  | Something to press at the end, such as a Button. |
| `variant` | `"line" \| "card" \| "floating" \| "plain"` | `"line"` | A line under it, a bar that stands on its own, one as wide as what is in it, with round ends, or nothing. |
| `sticky` | `boolean` | `false` | Stays at the top. The line, and a surface under it, only come once something has moved below it. |
| `announcement` | `ReactNode` |  | One line of news over it. It moves away with the page. |
| `announcementLabel` | `string` | `"News"` | What that line is, for screen readers. |
| `search` | `ReactNode` |  | A place for a search field, before the actions. On a phone it is left out. |
| `onSearch` | `() => void` |  | Adds a button that opens your search, such as a Command Palette. On a phone it is only its icon. |
| `searchLabel` | `string` | `"Search"` | What that button says. |
| `searchKeys` | `string` |  | The keys that do the same, such as `⌘K`. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Where the links stand. |
| `label` | `string` | `"Main"` | What the links lead through, for screen readers. |
| `menuLabel` | `string` | `"Menu"` | What the button for the menu is called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<header>` does.

## Keyboard

- `Tab`: Go to the next link
- `Enter`: Go there, or open the menu
- `Esc`: Close the menu

[Back to the docs](README.md)
