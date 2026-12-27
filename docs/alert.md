# Alert

A message on the page about something people should know.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/alert-dark.png"><img src="../.github/media/alert-light.png" alt="Alert" width="560"></picture>

- Info, success, warning and danger, each with its own sign
- A title, a few words, or both
- Room for a button and a cross
- Read out by itself, and at once when it is bad news

## When to use it

- **Use it when:** Something on this page needs to be known while people work on it: a plan that ran out, a file that did not load.
- **Use something else when:** It is about something that just happened and can go by itself. Use Toast. For the whole site, use Banner.

## Usage

```tsx
import { Alert } from "kazi-ui";

export function Example() {
  return (
    <Alert tone="warning" title="Your trial ends on Friday">
      Add a card to keep your projects running.
    </Alert>
  );
}
```

## Examples

### Kinds

The sign and the words say it too, since not everyone sees the color.

```tsx
<Alert title="Exports now include the time zone" />
<Alert tone="success" title="The domain is connected" />
<Alert tone="danger" title="The build failed">
  Line 42 of app.tsx has a type error.
</Alert>
```

### Something to do

Put the one thing that helps beside it.

```tsx
<Alert
  tone="danger"
  title="Payment failed"
  action={
    <Button size="small" variant="soft">
      Try again
    </Button>
  }
  onClose={() => {}}
>
  The bank said no to the card that ends in 4242.
</Alert>
```

### Quiet

On a surface that already has lines around it.

```tsx
<Alert variant="soft" icon={false}>
  Only people on your team can see this page.
</Alert>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "danger"` | `"info"` | What kind of news it is. Danger is read out at once, the others when a screen reader has time. |
| `title` | `ReactNode` |  | What happened, in a few words. |
| `children` | `ReactNode` |  | What it means, or what to do about it. |
| `icon` | `ReactNode` |  | An icon of your own. `false` leaves it out. |
| `variant` | `"outline" \| "soft"` | `"outline"` | A panel with a line around it, or a quiet fill. |
| `action` | `ReactNode` |  | Something to press, such as a small Button. |
| `onClose` | `() => void` |  | Adds a cross. Runs when it is pressed. |
| `closeLabel` | `string` | `"Dismiss"` | What the cross is called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
