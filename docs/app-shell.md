# App Shell

The layout of an app, with a top bar, a sidebar and a details panel.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/app-shell-dark.png"><img src="../.github/media/app-shell-light.png" alt="App Shell" width="560"></picture>

- Takes what Navbar and Sidebar take, and wires them together
- The sidebar and the inspector go away with a button each
- On a small screen, or in a small place, both open over the page
- A main part that a link for the keyboard goes straight to
- The window scrolls, or only the middle does

## When to use it

- **Use it when:** Your app has places to go to and work to do in the middle.
- **Use something else when:** It is a page to read. A Navbar and a Footer are enough.

## Usage

```tsx
import { AppShell, Avatar, DescriptionList, Heading, Text } from "kazi-ui";
import { CalendarIcon, MapPinIcon, UsersIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <AppShell
      navbar={{
        logo: "Harbor",
        actions: <Avatar size={28} name="Noor Haddad" />,
      }}
      sidebar={{
        label: "Harbor",
        groups: [
          {
            items: [
              {
                label: "Trips",
                href: "#trips",
                icon: <CalendarIcon />,
                current: true,
              },
              { label: "Boats", href: "#boats", icon: <MapPinIcon /> },
              { label: "People", href: "#people", icon: <UsersIcon /> },
            ],
          },
        ],
      }}
      inspector={
        <DescriptionList
          items={[
            { term: "Boat", detail: "Heron" },
            { term: "Seats", detail: "120" },
            { term: "Leaves", detail: "9:40" },
          ]}
        />
      }
      inspectorLabel="About this trip"
    >
      <Heading level={2}>Trips today</Heading>
      <Text>Forty-two boats leave from four piers.</Text>
    </AppShell>
  );
}
```

## Examples

### Without a sidebar

Leave out what you do not need.

```tsx
<AppShell
  nested
  height="place"
  navbar={{ logo: "Tickets" }}
  className="h-56 rounded-[min(1rem,var(--corner,1rem))] border border-line"
>
  <Text>Nothing was sold yet today.</Text>
</AppShell>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `navbar` | `Omit<NavbarProps, keyof Look \| "ref">` |  | The bar at the top: what Navbar takes. |
| `sidebar` | `Omit<SidebarProps, keyof Look \| "ref">` |  | The list of places at the side: what Sidebar takes. On a small screen it opens over the page. |
| `inspector` | `ReactNode` |  | More about what is picked, at the other side. On a small screen it opens over the page too. |
| `inspectorLabel` | `string` |  | What the inspector is called, on its button and for screen readers. |
| `collapsed` | `boolean` |  | Whether the sidebar is away, when you keep that yourself. |
| `defaultCollapsed` | `boolean` |  |  |
| `onCollapsedChange` | `(collapsed: boolean) => void` |  |  |
| `inspectorOpen` | `boolean` |  | Whether the inspector is there, when you keep that yourself. |
| `defaultInspectorOpen` | `boolean` |  |  |
| `onInspectorOpenChange` | `(open: boolean) => void` |  |  |
| `height` | `"window" \| "place"` |  | As high as the window, with the page scrolling, or as high as its place, with only the middle scrolling. |
| `nested` | `boolean` |  | The page around it has a main part of its own, such as in an example. |
| `children` | `ReactNode` |  | What is on the page. |
| `skipLabel` | `string` |  | The words on the link for the keyboard, and on the button for the sidebar. |
| `sidebarLabel` | `string` |  |  |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: First to the link that skips to the content
- `Esc`: Close the sidebar on a small screen

[Back to the docs](README.md)
