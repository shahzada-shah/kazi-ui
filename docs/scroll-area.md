# Scroll Area

A scrolling box with a thin scrollbar.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scroll-area-dark.png"><img src="../.github/media/scroll-area-light.png" alt="Scroll Area" width="560"></picture>

- The scrolling of the device, only with a thinner bar
- Down, sideways or both
- A thin line at each side where there is more
- The arrow keys scroll it too

## When to use it

- **Use it when:** A list or a table has less room than it needs.
- **Use something else when:** The page itself can scroll.

## Usage

```tsx
import { ListGroup, ScrollArea } from "kazi-ui";

export function Example() {
  return (
    <ScrollArea
      label="Departures"
      maxHeight="12rem"
      className="rounded-xl border border-black/10 dark:border-white/10"
    >
      <ListGroup
        variant="line"
        items={[
          "09:20",
          "09:40",
          "10:05",
          "10:20",
          "10:45",
          "11:10",
          "11:30",
        ].map((time) => ({ label: "Bay line", detail: time }))}
      />
    </ScrollArea>
  );
}
```

## Examples

### Sideways

The bar shows once someone points at it.

```tsx
<ScrollArea
  direction="sideways"
  bar="hover"
  label="Lines"
  className="max-w-xs"
>
  <div className="flex gap-2 pb-3">
    {["Bay", "Coast", "River", "Island", "Night", "Market", "Harbor"].map(
      (line) => (
        <Button key={line} size="small" variant="soft">
          {line}
        </Button>
      ),
    )}
  </div>
</ScrollArea>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `direction` | `"down" \| "sideways" \| "both"` | `"down"` | Which way it scrolls. |
| `maxHeight` | `string` |  | The most it is high, such as `20rem`. Left out, it is as high as its place. |
| `label` | `string` | `"More to scroll"` | What is in it, for screen readers. |
| `edges` | `boolean` | `true` | A thin line at each side where there is more. |
| `bar` | `"hover" \| "always"` | `"always"` | When the bar shows: only while someone is there, or always. |
| `children` | `ReactNode` |  | What is inside, as long or as wide as it needs to be. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Arrow keys`: Scroll it
- `PageUp, PageDown`: Scroll by what fits
- `Home, End`: Go to the start or the end

[Back to the docs](README.md)
