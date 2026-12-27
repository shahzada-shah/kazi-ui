# Breadcrumb

The path to this page, with a link for each level.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/breadcrumb-dark.png"><img src="../.github/media/breadcrumb-light.png" alt="Breadcrumb" width="560"></picture>

- A link for each level, and the page people are on
- Folds the middle into a menu when there are many
- Icons, and an arrow or a slash between them
- A mark that slides to the current level
- Arrow keys in the menu

## When to use it

- **Use it when:** Pages lie three or more levels deep, and people come in from the side.
- **Use something else when:** There are only two levels. A link back is enough. For steps in a task use Stepper.

## Usage

```tsx
import { Breadcrumb } from "kazi-ui";

export function Example() {
  return (
    <Breadcrumb
      items={[
        { label: "Projects", href: "#projects" },
        { label: "Harbor", href: "#harbor" },
        { label: "Settings" },
      ]}
    />
  );
}
```

## Examples

### Many levels

The first and the last ones stay. The rest is one press away.

```tsx
<Breadcrumb
  max={4}
  items={[
    { label: "Home", href: "#home", icon: <HomeIcon /> },
    { label: "Projects", href: "#projects" },
    { label: "Harbor", href: "#harbor" },
    { label: "Releases", href: "#releases" },
    { label: "Winter", href: "#winter" },
    { label: "Notes" },
  ]}
/>
```

### A slash

Closer to an address.

```tsx
<Breadcrumb
  sign="slash"
  items={[
    { label: "noor", href: "#noor" },
    { label: "harbor", href: "#harbor" },
    { label: "main" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly BreadcrumbItem[]` | `[]` | The way here, from the top to this page. |
| `max` | `number` | `4` | The most that show. The ones in the middle fold into a menu. |
| `sign` | `"chevron" \| "slash"` | `"chevron"` | What stands between two of them. |
| `moreLabel` | `string` | `"Show the levels between"` | What the button for the folded ones is called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

## Keyboard

- `Enter`: Open the folded levels, or follow a link
- `↑ ↓`: Move through the folded levels
- `Esc`: Close them

[Back to the docs](README.md)
