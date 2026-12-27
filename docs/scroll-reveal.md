# Scroll Reveal

Fades content in when it scrolls into view.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scroll-reveal-dark.png"><img src="../.github/media/scroll-reveal-light.png" alt="Scroll Reveal" width="560"></picture>

- Follows the scrolling, not a clock
- Fades in, or rises a little too
- Every child by itself, for a list or a grid
- Stays once it is there, or goes back out
- What is seen first is simply there, and so is the end of the page
- Stands still for people who ask their device for less movement

## When to use it

- **Use it when:** A long page tells a story, part by part.
- **Use something else when:** People came to find or do something. Let it just be there.

## Usage

```tsx
import { Card, ScrollArea, ScrollReveal } from "kazi-ui";

export function Example() {
  return (
    <ScrollArea maxHeight="17rem" label="The three piers">
      <div className="grid gap-16 p-6">
        <p className="text-sm">Scroll down.</p>
        {[
          "North Pier has the most room, and the least wind.",
          "West Bay is the one the ferries like.",
          "The old harbor closes in winter.",
        ].map((words) => (
          <ScrollReveal key={words}>
            <Card title={words} />
          </ScrollReveal>
        ))}
      </div>
    </ScrollArea>
  );
}
```

## Examples

### One after the other

With each, every child comes in by itself.

```tsx
<ScrollArea maxHeight="15rem" label="Boats">
  <p className="p-6 pb-40 text-sm">Scroll down.</p>
  <ScrollReveal each className="grid grid-cols-2 gap-3 p-6 pt-0">
    {["Day boat", "Night boat", "Island boat", "Bike boat"].map((boat) => (
      <Card key={boat} size="small" title={boat} />
    ))}
  </ScrollReveal>
</ScrollArea>
```

### Both ways

It goes back out when people scroll up. Here it only fades.

```tsx
<ScrollArea maxHeight="13rem" label="Night boats">
  <p className="p-6 pb-40 text-sm">Scroll down, and up again.</p>
  <ScrollReveal again effect="fade" className="p-6 pt-0">
    <p className="text-lg font-medium">
      Night boats leave every hour until 03:00.
    </p>
  </ScrollReveal>
</ScrollArea>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What comes in. |
| `effect` | `"fade" \| "rise"` | `"rise"` | Fades in, or fades in and rises a little. |
| `each` | `boolean` | `false` | Every child comes in by itself, as it gets there. For a list or a grid. |
| `again` | `boolean` | `false` | Goes back out when people scroll up again. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
