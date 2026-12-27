# Tooltip

A short label on hover or keyboard focus.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tooltip-dark.png"><img src="../.github/media/tooltip-light.png" alt="Tooltip" width="560"></picture>

- Shows after a short wait, and at once for the next one in a row
- Follows the keyboard as well as the pointer
- Ink for a word, paper for a sentence
- Shows the keys that do the same

## When to use it

- **Use it when:** A button is only an icon, or a number needs a word about how it was counted.
- **Use something else when:** People need it to go on. Write it on the page: a tooltip does not show on a phone. For something to press inside it, use Dropdown.

## Usage

```tsx
import { Button, Tooltip } from "kazi-ui";
import { CopyIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Tooltip text="Copy the link" keys="⌘C">
      <Button icon={<CopyIcon />} aria-label="Copy" />
    </Tooltip>
  );
}
```

## Examples

### With its keys

A good place to teach a shortcut.

```tsx
<Tooltip text="Copy the link" keys="⌘C">
  <Button variant="soft" icon={<CopyIcon />} aria-label="Copy" />
</Tooltip>
```

### A sentence

Paper has the color of a menu, which is easier to read when there is more to say.

```tsx
<Tooltip
  variant="paper"
  side="bottom"
  text="Counts each run once, also when it was started again."
>
  <Button
    variant="quiet"
    icon={<InfoIcon />}
    aria-label="How this is counted"
  />
</Tooltip>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `ReactNode` |  | What it says. A few words: it goes away again, so nothing that people need belongs only here. |
| `keys` | `string` |  | The keys that do the same, such as `⌘K`. |
| `children` | `ReactNode` |  | What it belongs to: one element that can be reached with the keyboard, such as a button. |
| `side` | `"top" \| "bottom" \| "start" \| "end"` | `"top"` | The side it shows on, when there is room. |
| `variant` | `"ink" \| "paper"` | `"ink"` | Ink stands out from the page. Paper has the color of a menu, for a longer text. |
| `delay` | `number` | `500` | How long the pointer rests before it shows, in milliseconds. The one next to it then shows at once. |
| `enterMotion` | `"rise" \| "fade" \| "none"` | `"rise"` | How it comes in: it rises a little, fades, or is there at once. |
| `className` | `string` |  | Your own classes for the note. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Tab`: Show it for the one the keyboard is on
- `Esc`: Put it away

[Back to the docs](README.md)
