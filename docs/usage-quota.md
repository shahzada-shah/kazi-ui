# Usage Quota

How much of a plan is used and when it resets.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/usage-quota-dark.png"><img src="../.github/media/usage-quota-light.png" alt="Usage Quota" width="560"></picture>

- What is used, what is left, and when it starts again
- It warns when little is left, in words too
- A button for what people can do about it
- A panel, or only what is in it

## When to use it

- **Use it when:** A plan has a limit for a day or a month.
- **Use something else when:** It is the budget of one run. Use Token Budget.

## Usage

```tsx
import { UsageQuota } from "kazi-ui";

export function Example() {
  return (
    <UsageQuota
      label="Messages"
      used={1240}
      limit={2000}
      resets="2027-07-01T00:00:00Z"
    />
  );
}
```

## Examples

### Nearly used up

With something to do about it.

```tsx
<UsageQuota
  label="Pictures"
  used={43}
  limit={50}
  action={{ label: "Get more", href: "#plans" }}
/>
<UsageQuota
  label="Minutes"
  used={600}
  limit={600}
  action={{ label: "Get more", href: "#plans" }}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `used` | `number` | `0` | How much is used. |
| `limit` | `number` | `0` | How much there is. |
| `label` | `string` | `"Usage"` | What is counted, such as `Messages`. |
| `resets` | `string \| number \| Date` |  | When it starts again from nothing: a time with its zone, such as `2026-07-01T00:00:00Z`. |
| `warnAt` | `number` | `0.8` | From how full it warns, from 0 to 1. |
| `dangerAt` | `number` | `0.95` | From how full it is urgent. |
| `action` | `{ label: string; href?: string; onClick?: () => void }` |  | What people can do about it, such as get more. |
| `format` | `(amount: number) => string` |  | Writes an amount. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only what is in it. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `locale` | `string` | `"en-US"` | The language of its numbers and times. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
