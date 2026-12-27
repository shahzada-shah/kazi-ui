# Banner

A message across the top or bottom of the page.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/banner-message-dark.png"><img src="../.github/media/banner-message-light.png" alt="Banner" width="560"></picture>

- Fixed to the top or the bottom, or where you put it
- A quiet surface, or ink that stands out
- Room for an icon and a button
- A cross, or none for something people have to know

## When to use it

- **Use it when:** Everyone on every page should know: work on the servers tonight, a new version.
- **Use something else when:** It is about one part of a page. Use Alert. For something that just happened, use Toast.

## Usage

```tsx
"use client";

import { Banner, Button } from "kazi-ui";

export function Example() {
  return (
    <Banner
      placement="inline"
      action={
        <Button size="small" variant="soft">
          See what is new
        </Button>
      }
      onOpenChange={(open) => console.log(open)}
    >
      Version 4.2 is here.
    </Banner>
  );
}
```

## Examples

### Ink

For the rare one that nobody should miss.

```tsx
<Banner placement="inline" variant="ink" icon={<InfoIcon />}>
  We work on the servers tonight from 22:00 to 23:00 UTC.
</Banner>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What it says, in one line if it can. |
| `icon` | `ReactNode` |  | A small icon or a Badge before the words. |
| `action` | `ReactNode` |  | Something to press, such as a small Button or a link. |
| `placement` | `"top" \| "bottom" \| "inline"` | `"top"` | Where it stays on the screen. `inline` leaves it where you put it. |
| `variant` | `"surface" \| "ink"` | `"surface"` | A quiet surface, or ink that stands out from the page. |
| `open` | `boolean` |  | Whether it shows, when you keep that yourself. |
| `defaultOpen` | `boolean` | `true` | Whether it shows at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when someone puts it away. |
| `locked` | `boolean` | `false` | Leaves out the cross, for something people have to know. |
| `closeLabel` | `string` | `"Dismiss"` | What the cross is called, for screen readers. |
| `label` | `string` | `"Announcement"` | What it is, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: Go to the button, then to the cross
- `Enter`: Press it

[Back to the docs](README.md)
