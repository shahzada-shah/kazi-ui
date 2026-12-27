# Expandable Text

Cuts off a long text and adds a button to show the rest.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/expandable-text-dark.png"><img src="../.github/media/expandable-text-light.png" alt="Expandable Text" width="560"></picture>

- As many lines as you say
- The button is only there when something is cut
- All of the text stays there for search and screen readers
- Opens by itself when the keyboard reaches a hidden link

## When to use it

- **Use it when:** A description or a review is long, and most people need the start.
- **Use something else when:** Everyone needs all of it.

## Usage

```tsx
import { ExpandableText } from "kazi-ui";

export function Example() {
  return (
    <ExpandableText lines={3}>
      <p>
        The harbor opened in 1904, when the first steam boat stopped at a pier
        made of wood. A storm took it ten winters later. The town built the next
        one of stone, and that is the one you stand on today.
      </p>
      <p>
        In summer twelve boats leave from here each day. The last one waits for
        the people who come down from the lighthouse.
      </p>
    </ExpandableText>
  );
}
```

## Examples

### A short text

Nothing is cut, so there is no button.

```tsx
<ExpandableText>The kiosk is open from 8:00 to 18:00.</ExpandableText>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The text: words, or paragraphs. |
| `lines` | `number` | `3` | How many lines show before the rest is cut. |
| `open` | `boolean` |  | Whether all of it shows, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Whether all of it shows at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `labels` | `{ more?: string; less?: string }` |  | What the button says. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
