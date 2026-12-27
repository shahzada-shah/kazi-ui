# Live Status Pill

A small pill for something in progress, such as a call or a delivery.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/live-status-pill-dark.png"><img src="../.github/media/live-status-pill-light.png" alt="Live Status Pill" width="560"></picture>

- One status in words, with a dot, an icon or a ring
- Four tones, and the words say it too
- Opens in place for more
- A new status is read out

## When to use it

- **Use it when:** Something runs for a while, and people want to see how it is doing.
- **Use something else when:** It is over in a moment. Use Toast.

## Usage

```tsx
import { LiveStatusPill } from "kazi-ui";

export function Example() {
  return (
    <LiveStatusPill
      status="Boats are 10 minutes late"
      tone="warning"
      detail="09:20"
    >
      There is fog on the bay. The next boat leaves at 09:40 from pier 4.
    </LiveStatusPill>
  );
}
```

## Examples

### Each kind

Without more to say, it is not a button.

```tsx
<LiveStatusPill status="All boats run on time" tone="success" />
<LiveStatusPill status="Sending your tickets" busy detail="3 of 8" />
<LiveStatusPill size="small" status="Pier 2 is closed" tone="danger" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `status` | `string` | `"Everything is running"` | What is going on, in a few words. |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | `"info"` | What kind of news it is. The words say it too, never the color alone. |
| `busy` | `boolean` | `false` | Something is still running. A ring takes the place of the dot. |
| `icon` | `ReactNode` |  | Takes the place of the dot. |
| `detail` | `ReactNode` |  | A few quiet letters at the end, such as a time. |
| `children` | `ReactNode` |  | More about it. The pill then opens. |
| `open` | `boolean` |  | Whether it is open, when you keep it yourself. |
| `defaultOpen` | `boolean` | `false` | Open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when it opens or closes. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
