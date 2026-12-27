# Confirm Popover

Asks for confirmation next to the button, without a dialog.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/confirm-popover-dark.png"><img src="../.github/media/confirm-popover-light.png" alt="Confirm Popover" width="560"></picture>

- Waits for a promise, and says so when it fails
- Red for something that removes
- Escape and a press outside go back
- The focus returns to the button

## When to use it

- **Use it when:** An action is small, and hard to undo.
- **Use something else when:** It needs the whole page to stop. Use Dialog.

## Usage

```tsx
"use client";

import { Button, ConfirmPopover } from "kazi-ui";
import { TrashIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ConfirmPopover
      danger
      title="Remove this trip?"
      description="The tickets stay in your mail."
      confirmLabel="Remove"
      onConfirm={() => console.log("Removed")}
    >
      <Button variant="soft" icon={<TrashIcon />}>
        Remove
      </Button>
    </ConfirmPopover>
  );
}
```

## Examples

### It waits

The panel stays until the work is done.

```tsx
<ConfirmPopover
  title="Send the timetable?"
  description="Everyone on the list gets it."
  confirmLabel="Send"
  onConfirm={() => new Promise((done) => setTimeout(done, 1200))}
>
  <Button>Send</Button>
</ConfirmPopover>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactElement` |  | What opens it: one element that can be pressed, such as a Button. |
| `title` | `ReactNode` | `"Are you sure?"` | The question. |
| `description` | `ReactNode` |  | What happens then, in a line or two. |
| `confirmLabel` | `string` | `"Confirm"` | What the button that goes on says. Name what it does. |
| `cancelLabel` | `string` | `"Cancel"` | What the button that goes back says. |
| `danger` | `boolean` | `false` | For something that removes. The button turns red. |
| `onConfirm` | `() => void \| Promise<unknown>` |  | Runs when someone confirms. With a promise it waits, and says so when that fails. |
| `failedLabel` | `string` | `"That did not work. Try again."` | What it says when the promise fails. |
| `side` | `"top" \| "bottom"` |  | The side it opens on, when there is room. |
| `align` | `"start" \| "center" \| "end"` | `"end"` | The edge it lines up with. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` |  | Whether it is open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `className` | `string` |  | Your own classes for the panel. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Tab`: Go to the answers
- `Esc`: Close it, and go back to the button

[Back to the docs](README.md)
