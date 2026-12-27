# Presence Stack

The people who have this page open right now.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/presence-stack-dark.png"><img src="../.github/media/presence-stack-light.png" alt="Presence Stack" width="560"></picture>

- Faces, and words that say who is at work
- The whole list opens from the faces
- Tells screen readers when someone comes or goes
- Says what each is doing in words, never only with a color

## When to use it

- **Use it when:** Several people work on the same page at the same time.
- **Use something else when:** You only show who belongs to a team. Use Avatar.

## Usage

```tsx
import { PresenceStack } from "kazi-ui";

export function Example() {
  return (
    <PresenceStack
      people={[
        { id: "1", name: "Noor Haddad", state: "editing", place: "Prices" },
        { id: "2", name: "Sam Okafor", state: "viewing", place: "Routes" },
        { id: "3", name: "Ines Duarte", state: "away" },
      ]}
    />
  );
}
```

## Examples

### Only faces

The words are still read out.

```tsx
<PresenceStack
  hideText
  size={24}
  people={[
    "Noor Haddad",
    "Sam Okafor",
    "Ines Duarte",
    "Tomo Ito",
    "Ada Lind",
  ].map((name) => ({ id: name, name }))}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `people` | `readonly PresentPerson[]` |  | Who is here. |
| `max` | `number` |  | How many faces show. The rest become a number. |
| `size` | `number` |  | How wide a face is, in pixels. |
| `hideText` | `boolean` |  | Leaves out the words beside the faces. They are still read out. |
| `label` | `string` |  | What the list is called. |
| `states` | `Partial<Record<NonNullable<PresentPerson["state"]>, string>>` |  | What each state is called. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Open the list
- `Esc`: Close it

[Back to the docs](README.md)
