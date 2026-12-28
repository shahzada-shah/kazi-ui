# Badge

A small label for a status or a count.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/badge-dark.png"><img src="../.github/media/badge-light.png" alt="Badge" width="560"></picture>

- Soft, solid, outline and plain, in three sizes
- Gray, or one of three kinds that mean something
- A number that rolls, alone or on the corner of a button
- A dot that breathes while something goes on
- A cross to take it off

## When to use it

- **Use it when:** A word or a number says what state something is in: draft, live, 4 unread.
- **Use something else when:** It can be pressed to do something. Use Button or Toggle Button. More than one or two on a row stop saying anything.

## Usage

```tsx
import { Badge } from "kazi-ui";

export function Example() {
  return (
    <Badge tone="success" dot>
      Live
    </Badge>
  );
}
```

## Examples

### On a corner

Give it what it sits on. A label says what the number means.

```tsx
<Badge
  count={3}
  label="3 unread"
  on={<Button variant="soft" icon={<BellIcon />} aria-label="News" />}
/>
```

### Kinds

Say it in words too, since not everyone sees the color.

```tsx
<Badge tone="success" dot>
  Live
</Badge>
<Badge tone="warning" dot>
  Late
</Badge>
<Badge tone="danger" dot>
  Failed
</Badge>
```

### Tags

Name each cross after what it takes off.

```tsx
{
  tags.map((name) => (
    <Badge
      key={name}
      size="large"
      onRemove={() => remove(name)}
      removeLabel={`Remove ${name}`}
    >
      {name}
    </Badge>
  ));
}
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What it says, in a word or two. |
| `tone` | `"neutral" \| "live" \| "violet" \| "teal" \| "pink" \| "success" \| "warning" \| "danger"` | `"neutral"` | What kind of news it is. Neutral has no color. Violet, teal and pink say nothing about good or bad: they tell kinds apart. |
| `variant` | `"soft" \| "solid" \| "outline" \| "plain"` |  | How much it stands out. Plain is only words, with a dot or an icon. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `icon` | `ReactNode` |  | A small icon before the words. |
| `dot` | `boolean` | `false` | A dot before the words. |
| `live` | `boolean` | `false` | The dot breathes slowly, for something going on right now. |
| `count` | `number` |  | A number, which rolls when it changes. |
| `max` | `number` | `99` | The most it counts to. Above that it says 99+. |
| `on` | `ReactNode` |  | What it sits on, at the top corner, such as a button. Without words or a count it is only a dot there. |
| `label` | `string` |  | What it means, for screen readers, such as "4 unread". |
| `onRemove` | `() => void` |  | Adds a cross. Runs when it is pressed. |
| `removeLabel` | `string` |  | What the cross is called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
