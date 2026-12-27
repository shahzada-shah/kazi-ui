# Skip Link

A link for keyboard users that jumps past the navigation.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/skip-link-dark.png"><img src="../.github/media/skip-link-light.png" alt="Skip Link" width="560"></picture>

- Hidden until Tab reaches it
- Moves the keyboard to the content, not only the page
- Words of your own

## When to use it

- **Use it when:** On every page with a menu. Put it first, before anything else.
- **Use something else when:** There is nothing to skip.

## Usage

```tsx
import { SkipLink } from "kazi-ui";

export function Example() {
  return (
    <div className="grid gap-3 text-sm">
      <SkipLink href="#skip-content" className="absolute" />
      <p>Press here, then Tab.</p>
      <p id="skip-content">The link leads here.</p>
    </div>
  );
}
```

## Examples

### How it looks

It stays in view here, to show it.

```tsx
<SkipLink href="#examples" className="not-sr-only static px-4 py-2.5">
  Skip to the timetable
</SkipLink>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | `"#main"` | The part it goes to, by its id. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<a>` does.

[Back to the docs](README.md)
