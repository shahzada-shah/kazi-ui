# Approval Card

Asks for a yes or no before an agent acts.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/approval-card-dark.png"><img src="../.github/media/approval-card-light.png" alt="Approval Card" width="560"></picture>

- Allow or deny, or a question with yes and no
- Shows exactly what would run
- Then says what was answered

## When to use it

- **Use it when:** Something costs money, changes a file, or cannot be undone.
- **Use something else when:** Your own app asks. Use Dialog.

## Usage

```tsx
import { ApprovalCard } from "kazi-ui";

export function Example() {
  return (
    <ApprovalCard
      title="Cancel two bookings?"
      command="bookings cancel 4821 4822"
    >
      Both boats leave tomorrow, so there is no refund.
    </ApprovalCard>
  );
}
```

## Examples

### A question

The buttons can say anything.

```tsx
<ApprovalCard
  kind="question"
  title="Is the lighthouse on your way?"
  className="max-w-sm"
/>
```

### Answered

It keeps what was said.

```tsx
<ApprovalCard
  title="Read your calendar?"
  defaultValue="allow"
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Is this okay?"` | What is asked. |
| `children` | `ReactNode` |  | What it is about. |
| `command` | `string` |  | Exactly what would run, such as a command. |
| `kind` | `"permission" \| "question"` | `"permission"` | Asks to be allowed something, or asks a question with a yes and a no. |
| `value` | `string \| null` |  | The answer, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The answer at the start. |
| `onAnswer` | `(answer: string) => void` |  | Runs with `"allow"` or `"deny"`. |
| `allowLabel` | `string` |  | What the buttons say. |
| `denyLabel` | `string` |  | What the button that says no says. |
| `answerLabel` | `(answer: string) => string` |  | Says the answer once there is one. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
