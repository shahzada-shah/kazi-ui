# API Key Manager

Create, rename and revoke API keys.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/api-key-manager-dark.png"><img src="../.github/media/api-key-manager-light.png" alt="API Key Manager" width="560"></picture>

- A new key is shown once, with a button to copy it
- Says whether each still works, and when it was used last
- Asks once more before it changes or stops one
- Waits for your app, and says so when that fails

## When to use it

- **Use it when:** People connect their own programs to your app.
- **Use something else when:** There is one secret to show. Use Secret Field.

## Usage

```tsx
"use client";

import { ApiKeyManager } from "kazi-ui";

export function Example() {
  const createKey = async (name: string) => ({
    name,
    secret: "kz_live_8Qm2vT5xLr0pWn7e",
  });
  const rotateKey = async (id: string) => ({
    id,
    secret: "kz_live_4Hd9sB1kYc6uJz3a",
  });
  const revokeKey = async (id: string) => id;

  return (
    <ApiKeyManager
      keys={[
        {
          id: "1",
          name: "Ticket machine",
          masked: "kz_live_…3f9a",
          created: "2026-08-02T09:00:00Z",
          lastUsed: "2026-12-26T07:12:00Z",
        },
        {
          id: "2",
          name: "Test screen",
          masked: "kz_test_…c21b",
          created: "2026-12-01T12:00:00Z",
        },
        {
          id: "3",
          name: "Old website",
          masked: "kz_live_…77d0",
          status: "revoked",
          created: "2025-03-11T10:00:00Z",
          lastUsed: "2026-05-30T18:40:00Z",
        },
      ]}
      onCreate={async (name) => (await createKey(name)).secret}
      onRotate={async (id) => (await rotateKey(id)).secret}
      onRevoke={(id) => revokeKey(id)}
    />
  );
}
```

## Examples

### No keys yet

With a way to make the first.

```tsx
<ApiKeyManager
  onCreate={() => "kz_live_8Qm2vT5xLr0pWn7e"}
  empty="No keys yet. Make one to connect your first machine."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"API keys"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `keys` | `readonly Key[]` | `[]` | The keys there are. |
| `onCreate` | `(name: string) => string \| Promise<string>` |  | Makes a key with this name, and gives back the whole of it. It is shown once. |
| `onRotate` | `(id: string) => string \| Promise<string>` |  | Makes a new key in place of this one, and gives back the whole of it. |
| `onRevoke` | `(id: string) => void \| Promise<unknown>` |  | Stops a key for good. |
| `empty` | `ReactNode` | `"No keys yet"` | What it says when there are none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
