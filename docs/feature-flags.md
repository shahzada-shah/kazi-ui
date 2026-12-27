# Feature Flags

Switches features on for everyone or for a share of users.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/feature-flags-dark.png"><img src="../.github/media/feature-flags-light.png" alt="Feature Flags" width="560"></picture>

- A name, what it does, where it is on, and for how many people
- A switch that waits until your app has saved it, and goes back when that failed
- A search
- Some can be locked

## When to use it

- **Use it when:** A team lets something new out step by step.
- **Use something else when:** They are settings of one person. Use Switch in a List Group.

## Usage

```tsx
"use client";

import { FeatureFlags } from "kazi-ui";

export function Example() {
  return (
    <FeatureFlags
      onFlagChange={() => new Promise((done) => setTimeout(done, 900))}
      flags={[
        {
          id: "1",
          name: "seat-map",
          description: "Choose a seat on the map",
          on: true,
          environments: ["Production", "Staging"],
          rollout: 25,
        },
        {
          id: "2",
          name: "night-ferry",
          description: "Tickets for crossings after midnight",
          environments: ["Staging"],
          rollout: 100,
        },
        {
          id: "3",
          name: "old-checkout",
          description: "The way to pay until May",
          on: true,
          environments: ["Production"],
          rollout: 5,
          locked: true,
        },
      ]}
    />
  );
}
```

## Examples

### None yet

Your own words.

```tsx
<FeatureFlags
  flags={[]}
  search={false}
  empty="Add your first flag in the code"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Feature flags"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `flags` | `readonly Flag[]` | `[]` | The flags. |
| `onFlagChange` | `(id: string, on: boolean) => void \| Promise<unknown>` |  | Runs when one is turned on or off. With a promise it waits, and goes back when that failed. |
| `search` | `string \| false` | `"Search flags"` | What the search field says, or `false` for none. |
| `empty` | `ReactNode` | `"No flags yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: From switch to switch
- `Space`: Turn it on or off

[Back to the docs](README.md)
