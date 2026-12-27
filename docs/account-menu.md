# Account Menu

The menu behind a user's avatar, with settings and sign out.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/account-menu-dark.png"><img src="../.github/media/account-menu-light.png" alt="Account Menu" width="560"></picture>

- The picture opens it, alone or with the name beside it
- Who it is stands on top, with a dot and words for whether they are there
- Rows with icons and keys, in groups
- Room for a Theme Switch, or something else of yours
- Signing out stands apart, at the end
- Escape closes it, and the focus goes back

## When to use it

- **Use it when:** People sign in to your app.
- **Use something else when:** It is about something else than the person. Use Dropdown.

## Usage

```tsx
"use client";

import { AccountMenu } from "kazi-ui";
import { CircleUserIcon, SettingsIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <AccountMenu
      name="Amira Kato"
      detail="amira@harbor.app"
      status="online"
      items={[
        { label: "Profile", icon: <CircleUserIcon />, href: "#profile" },
        { label: "Settings", icon: <SettingsIcon />, keys: "⌘," },
      ]}
      onSignOut={() => {}}
    />
  );
}
```

## Examples

### In a sidebar

With the name beside it, and a switch for light and dark inside.

```tsx
<AccountMenu
  variant="row"
  name="Jonas Reed"
  detail="Night crew"
  status="away"
  items={[
    { label: "Settings", icon: <SettingsIcon />, href: "#settings" },
    {
      label: "Help",
      items: [
        { label: "Guides", href: "#guides" },
        { label: "Write to us", href: "#write" },
      ],
    },
  ]}
  onSignOut={() => {}}
>
  <span>Theme</span>
  <ThemeSwitch size="small" apply={false} />
</AccountMenu>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Who is signed in. |
| `detail` | `ReactNode` |  | A quieter line under the name, such as an address or a role. |
| `picture` | `string` |  | The address of their picture. Without one it shows their letters. |
| `status` | `"online" \| "away" \| "busy" \| "offline"` |  | Whether they are there, as a dot on the picture and in words. |
| `statusLabel` | `string` |  | What the dot means, in your own words. |
| `items` | `readonly (MenuItem \| AccountMenuGroup)[]` | `[]` | The rows, or groups of them with a line between. |
| `children` | `ReactNode` |  | Something of your own over the last row, such as a Theme Switch. |
| `onSignOut` | `() => void` |  | Adds a row at the end that signs out, and runs when it is pressed. |
| `signOutLabel` | `string` | `"Sign out"` | What that row says. |
| `variant` | `"picture" \| "row"` | `"picture"` | The picture alone, or with the name beside it, for the foot of a Sidebar. |
| `size` | `number` | `32` | How large the picture on the button is, in pixels. |
| `label` | `string` | `"Account"` | What the button is called, for screen readers. The name follows it. |
| `align` | `"start" \| "end"` |  | The edge the panel lines up with. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↓`: Open it
- `↑  ↓`: Go through the rows
- `Home, End`: The first and the last
- `Escape`: Close it

[Back to the docs](README.md)
