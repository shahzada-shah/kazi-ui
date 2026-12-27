# Sidebar

The main navigation of an app, down the side.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/sidebar-dark.png"><img src="../.github/media/sidebar-light.png" alt="Sidebar" width="560"></picture>

- Links in groups, with icons and counts
- Marks the page people are on
- Places with more under them open and close
- One quiet surface that glides to the place someone points at
- Room at the top and at the bottom

## When to use it

- **Use it when:** An app has more places than fit across the top, and people go back and forth.
- **Use something else when:** There are five or fewer. Use Navbar, or Bottom Navigation on a phone.

## Usage

```tsx
import { Sidebar } from "kazi-ui";
import { FolderIcon, HomeIcon, InboxIcon, UsersIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Sidebar
      groups={[
        {
          items: [
            { label: "Home", icon: <HomeIcon />, href: "#home" },
            {
              label: "Inbox",
              icon: <InboxIcon />,
              href: "#inbox",
              detail: "4",
              current: true,
            },
          ],
        },
        {
          label: "Work",
          items: [
            {
              label: "Projects",
              icon: <FolderIcon />,
              defaultOpen: true,
              items: [
                { label: "Harbor", href: "#harbor" },
                { label: "Island", href: "#island" },
              ],
            },
            { label: "People", icon: <UsersIcon />, href: "#people" },
          ],
        },
      ]}
    />
  );
}
```

## Examples

### On a surface

With who is signed in at the bottom.

```tsx
<Sidebar
  variant="card"
  size="small"
  label="Settings"
  groups={[
    {
      label: "Account",
      items: [
        { label: "Profile", href: "#profile", current: true },
        { label: "Security", href: "#security" },
      ],
    },
  ]}
  footer={
    <div className="flex items-center gap-2 border-t border-line p-2 pb-0">
      <Avatar name="Ines Moreau" size={28} />
      Ines Moreau
    </div>
  }
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `groups` | `readonly SidebarGroup[]` | `[]` | The places, in groups. |
| `header` | `ReactNode` |  | Stays at the top, such as a logo or who is signed in. |
| `footer` | `ReactNode` |  | Stays at the bottom. |
| `label` | `string` | `"Main"` | What it leads through, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `variant` | `"plain" \| "card"` | `"plain"` | A surface with a line around it, or nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Tab`: Go to the next place
- `Enter`: Go there, or open and close what is under it

[Back to the docs](README.md)
