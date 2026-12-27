# Anchor Navigation

Links to the sections of a page. The one in view is marked.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/anchor-navigation-dark.png"><img src="../.github/media/anchor-navigation-light.png" alt="Anchor Navigation" width="560"></picture>

- Follows the page as it scrolls
- A line that slides to the part in view
- Parts of a part, one step in
- Tells your app which part it is
- Real links, so an address can be shared

## When to use it

- **Use it when:** A page is long, and people come for one part of it.
- **Use something else when:** It has three short parts. They can scroll.

## Usage

```tsx
import { AnchorNavigation } from "kazi-ui";

export function Example() {
  return (
    <AnchorNavigation
      title="On this page"
      items={[
        { label: "Preview", href: "#preview" },
        { label: "Playground", href: "#playground" },
        {
          label: "Examples",
          href: "#examples",
          items: [{ label: "Small", href: "#small" }],
        },
        { label: "Props", href: "#props" },
      ]}
    />
  );
}
```

## Examples

### Small

Without a title, for a narrow side.

```tsx
<AnchorNavigation
  size="small"
  aria-label="Parts of the guide"
  items={[
    { label: "When to use it", href: "#when" },
    { label: "Keyboard", href: "#keyboard" },
  ]}
  className="max-w-48"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly AnchorItem[]` | `[]` | The parts of the page, by the id of each. |
| `title` | `string` |  | What stands above it. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `onActiveChange` | `(id: string) => void` |  | Runs when another part comes into view, with its id. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<nav>` does.

[Back to the docs](README.md)
