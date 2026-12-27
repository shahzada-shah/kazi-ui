# Pull to Refresh

Refreshes a list when it is pulled down.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/pull-to-refresh-dark.png"><img src="../.github/media/pull-to-refresh-light.png" alt="Pull to Refresh" width="560"></picture>

- A finger that goes far enough, and lets go
- A button that does the same, for everyone else
- Says that it is busy, done, or that it failed
- Any list, with its own scrolling

## When to use it

- **Use it when:** A list on a phone changes while people look at it.
- **Use something else when:** It can refresh by itself. Then do that.

## Usage

```tsx
"use client";

import { ListGroup, PullToRefresh } from "kazi-ui";

export function Example() {
  return (
    <PullToRefresh
      label="Departures"
      onRefresh={() => new Promise((done) => setTimeout(done, 1200))}
      className="h-64"
    >
      <ListGroup
        items={[
          { label: "Bay line", detail: "09:20" },
          { label: "Coast line", detail: "09:40" },
          { label: "River line", detail: "10:05" },
          { label: "Island line", detail: "10:20" },
        ]}
      />
    </PullToRefresh>
  );
}
```

## Examples

### When it fails

It says so, and the button is still there.

```tsx
<PullToRefresh
  label="Messages"
  onRefresh={() => Promise.reject(new Error("offline"))}
  className="max-w-sm"
>
  <p className="py-3 text-sm">Press Refresh to see it fail.</p>
</PullToRefresh>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `onRefresh` | `() => Promise<unknown> \| void` |  | Gets what is new. It says that it is busy until the promise is done. |
| `children` | `ReactNode` |  | What is refreshed. It scrolls inside when you give it a height. |
| `label` | `string` | `"List"` | What it is, for screen readers. |
| `labels` | `{ button?: string; pull?: string; ready?: string; busy?: string; done?: string; failed?: string }` |  | What it says. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
