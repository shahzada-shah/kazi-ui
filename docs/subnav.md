# Subnav

A second row of links under the top bar.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/subnav-dark.png"><img src="../.github/media/subnav-light.png" alt="Subnav" width="560"></picture>

- A line slides to the page people are on
- A quiet surface glides along with the pointer and the keyboard
- Scrolls sideways when there is no room, and fades where there is more
- Can stay at the top while the page scrolls
- Counts, icons, and a button at the end
- Real links in a nav, for screen readers

## When to use it

- **Use it when:** One part of an app has a few pages of its own.
- **Use something else when:** It switches what is shown on the same page. Use Tabs.

## Usage

```tsx
import { Subnav } from "kazi-ui";

export function Example() {
  return (
    <Subnav
      label="West Bay"
      items={[
        { label: "Overview", href: "#overview", current: true },
        { label: "Ferries", href: "#ferries", detail: 12 },
        { label: "Crew", href: "#crew" },
        { label: "Repairs", href: "#repairs", detail: 3 },
        { label: "Settings", href: "#settings" },
      ]}
    />
  );
}
```

## Examples

### With icons and a button

The button stays, and the pages scroll.

```tsx
<Subnav
  size="small"
  label="This ferry"
  items={[
    { label: "Route", href: "#route", icon: <MapPinIcon />, current: true },
    { label: "Times", href: "#times", icon: <ClockIcon /> },
    { label: "People", href: "#people", icon: <UsersIcon /> },
  ]}
  end={
    <Button size="small" variant="soft">
      Edit
    </Button>
  }
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly SubnavItem[]` | `[]` | The pages of this part, one of them marked as `current`. |
| `label` | `string` | `"In this part"` | What they lead through, for screen readers. |
| `end` | `ReactNode` |  | Something at the end that does not scroll, such as a Button. |
| `sticky` | `boolean \| number` | `false` | Stays at the top while the page scrolls. A number leaves room for what is over it, in pixels. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Tab`: To the next page
- `Enter`: Go there

[Back to the docs](README.md)
