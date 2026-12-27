# Visually Hidden

Text for screen readers that does not show on the page.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/visually-hidden-dark.png"><img src="../.github/media/visually-hidden-light.png" alt="Visually Hidden" width="560"></picture>

- Takes no room and draws nothing
- Can show itself while the keyboard is on something inside
- A span, a paragraph or a heading

## When to use it

- **Use it when:** Something is clear to see, and not to hear.
- **Use something else when:** The words help everyone. Show them.

## Usage

```tsx
import { Button, VisuallyHidden } from "kazi-ui";

export function Example() {
  return (
    <Button variant="soft">
      Read more <VisuallyHidden>about the night boats</VisuallyHidden>
    </Button>
  );
}
```

## Examples

### Shown to the keyboard

Press Tab to see it.

```tsx
<div className="grid justify-items-center gap-2">
  <VisuallyHidden focusable>
    <Button size="small" variant="outline">
      Skip the map
    </Button>
  </VisuallyHidden>
  <Text>A map of the bay is here.</Text>
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `as` | `"span" \| "div" \| "h2" \| "h3" \| "p"` | `"span"` | The element it is. |
| `focusable` | `boolean` | `false` | Shows it while the keyboard is on something inside, such as a link. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
