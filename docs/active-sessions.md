# Active Sessions

The devices signed in to an account, each with a sign-out button.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/active-sessions-dark.png"><img src="../.github/media/active-sessions-light.png" alt="Active Sessions" width="560"></picture>

- The device people use now comes first, and cannot be signed out here
- Asks once more before it signs one out
- Waits for your app, and says so when that fails
- When each was used last, with the exact time in a note

## When to use it

- **Use it when:** People look after the safety of their account.
- **Use something else when:** You show who works on a page now. Use Presence Stack.

## Usage

```tsx
"use client";

import { ActiveSessions } from "kazi-ui";

export function Example() {
  return (
    <ActiveSessions
      sessions={[
        {
          id: "1",
          device: "MacBook Air",
          kind: "laptop",
          browser: "Safari on macOS",
          location: "Lisbon",
          current: true,
        },
        {
          id: "2",
          device: "iPhone",
          kind: "phone",
          browser: "Safari on iOS",
          location: "Lisbon",
          lastActive: "2026-12-20T18:12:00Z",
        },
        {
          id: "3",
          device: "Office computer",
          kind: "desktop",
          browser: "Firefox on Linux",
          location: "Porto",
          lastActive: "2026-11-30T09:05:00Z",
        },
      ]}
      onRevoke={(id) => console.log(id)}
    />
  );
}
```

## Examples

### Only this one

There is nothing to sign out.

```tsx
<ActiveSessions
  title="Signed in"
  sessions={[
    {
      id: "1",
      device: "Android phone",
      kind: "phone",
      browser: "Chrome on Android",
      current: true,
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `sessions` | `readonly Device[]` | `[]` | Where someone is signed in. |
| `onRevoke` | `(id: string) => void \| Promise<unknown>` |  | Runs when someone signs a device out. With a promise it waits, and says so when that fails. |
| `title` | `ReactNode` | `"Where you are signed in"` |  |
| `description` | `ReactNode` |  |  |
| `confirm` | `boolean` | `true` | Asks once more before it signs a device out. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the rows. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
