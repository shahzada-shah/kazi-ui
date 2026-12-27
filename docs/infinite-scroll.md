# Infinite Scroll

Loads more of a list as people near its end.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/infinite-scroll-dark.png"><img src="../.github/media/infinite-scroll-light.png" alt="Infinite Scroll" width="560"></picture>

- It starts a little before the end, so nobody waits
- In a box of its own, or with the page
- A button for people who do not scroll
- After a few parts it can wait for that button, so the end of the page stays in reach
- When a part does not come, people can try again
- It says when that was all

## When to use it

- **Use it when:** People look through a long list without an aim.
- **Use something else when:** They look for a certain row, or want to come back to it. Use Pagination.

## Usage

```tsx
"use client";

import { useState } from "react";
import { InfiniteScroll, ListGroup } from "kazi-ui";

export function Example() {
  const next = (from: number) =>
    Array.from({ length: 10 }, (_, index) => ({ label: "Crossing " + (from + index + 1) }));
  const [crossings, setCrossings] = useState(() => next(0));
  const loadMore = async () =>
    setCrossings([...crossings, ...next(crossings.length)]);

  return (
    <InfiniteScroll
      maxHeight="16rem"
      label="Crossings"
      more={crossings.length < 40}
      onLoadMore={loadMore}
    >
      <ListGroup variant="plain" items={crossings} />
    </InfiniteScroll>
  );
}
```

## Examples

### When it did not come

Press the button to see it.

```tsx
<InfiniteScroll
  more
  auto={0}
  onLoadMore={() => Promise.reject(new Error("offline"))}
>
  <ListGroup
    items={[
      { label: "West Bay", detail: "9:30" },
      { label: "North Pier", detail: "10:00" },
    ]}
  />
</InfiniteScroll>
```

### All of it

With words of your own at the end.

```tsx
<InfiniteScroll end="You have seen all four piers">
  <ListGroup items={[{ label: "East Quay", detail: "12:40" }]} />
</InfiniteScroll>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What is there so far, such as a List Group. |
| `onLoadMore` | `() => unknown` |  | Brings the next part. Give back a promise, and it waits. When that fails, people can try again. |
| `more` | `boolean` | `false` | Whether there is more to come. |
| `auto` | `number` | `Infinity` | How many parts come by themselves. After that people press a button, so they can reach what stands below. |
| `ahead` | `number` | `240` | How far before the end it starts, in pixels. |
| `maxHeight` | `string` |  | Scrolls in a box of this height, such as `20rem`. Left out, the page scrolls. |
| `label` | `string` | `"List"` | What it is, for screen readers, when it scrolls in a box. |
| `end` | `ReactNode` | `"That is all"` | What it says at the end. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the list, and to the button
- `↑  ↓`: Scroll
- `Enter`: Load more

[Back to the docs](README.md)
