# Pull Quote

One sentence, set large, so it is what people remember.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pull-quote-dark.png"><img src="../.github/media/pull-quote-light.png" alt="Pull Quote" width="560"></picture>

- A line at the side, lines above and below, or a large mark
- Who said it, and where to read it
- Two sizes

## When to use it

- **Use it when:** One sentence says it better than the rest.
- **Use something else when:** You quote a source for its facts. Use the quote in Typography.

## Usage

```tsx
import { PullQuote } from "kazi-ui";

export function Example() {
  return (
    <PullQuote by="Noor Haddad" detail="Captain of the first boat">
      You do not steer in the fog. You listen.
    </PullQuote>
  );
}
```

## Examples

### Between lines

In the middle of the page.

```tsx
<PullQuote variant="rules" size="large">
  The harbor is quiet for eleven minutes a day.
</PullQuote>
```

### With a mark

A large mark over the words.

```tsx
<PullQuote variant="mark" by="Theo Lind">
  I stopped waiting for good light, and went out anyway.
</PullQuote>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What was said. |
| `by` | `string` |  | Who said it. |
| `detail` | `string` |  | What they do, or where it is from. |
| `href` | `string` |  | Where it can be read in full. |
| `variant` | `"line" \| "rules" \| "mark"` | `"line"` | A line at the side, lines above and below, or a large mark. |
| `size` | `"medium" \| "large"` | `"medium"` | How large the words are. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

[Back to the docs](README.md)
