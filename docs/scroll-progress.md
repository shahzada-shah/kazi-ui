# Scroll Progress

A thin bar that fills as the page is read.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/scroll-progress-dark.png"><img src="../.github/media/scroll-progress-light.png" alt="Scroll Progress" width="560"></picture>

- For the page, or for a part that scrolls
- Tells you how far, so you can use it
- Screen readers can ask for it
- Follows at once without movement

## When to use it

- **Use it when:** An article is long.
- **Use something else when:** Something loads. Use Progress.

## Usage

```tsx
import { ScrollProgress } from "kazi-ui";

export function Example() {
  return (
    <div tabIndex={0} className="h-56 overflow-y-auto rounded-xl border border-black/10 dark:border-white/10">
      <ScrollProgress of="parent" />
      <div className="grid gap-4 p-5">
        <p>
          The first boat leaves before the sun is up. It carries the mail, the
          bread and a few people who like the quiet.
        </p>
        <p>
          By eight the pier is full. The Bay line leaves every twenty minutes, and
          nobody runs, since the next one is never far.
        </p>
        <p>
          At noon the wind turns. The boats lean a little, and the gulls stand
          still in the air beside them.
        </p>
        <p>
          In the evening the lights come on, one after the other, from the market
          to the lighthouse.
        </p>
      </div>
    </div>
  );
}
```

## Examples

### Another name

Say what it follows.

```tsx
<div
  tabIndex={0}
  aria-label="Rules"
  role="region"
  className="h-24 max-w-xs overflow-y-auto text-sm"
>
  <ScrollProgress of="parent" label="How far you are in the rules" />
  <p className="py-3 pe-3">
    Keep the gate free. Hold on to your hat. Bikes stand at the back. Dogs are
    welcome, and so are children. The crew has the last word. Please take your
    cup with you when you leave the boat.
  </p>
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `of` | `"page" \| "parent"` | `"page"` | Follows the whole page, or the part that scrolls around it. Put it first in there. |
| `label` | `string` | `"How far you have read"` | What it is, for screen readers. |
| `onValueChange` | `(percent: number) => void` |  | Runs with how far it is, from 0 to 100. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
