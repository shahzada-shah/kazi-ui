# Dialog Stack

Dialogs that open on top of each other, with a way back.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/dialog-stack-dark.png"><img src="../.github/media/dialog-stack-light.png" alt="Dialog Stack" width="560"></picture>

- The edges of what is underneath stay in sight
- Back or Escape takes one away, and the cross closes all
- The focus goes back to where people were
- What was typed underneath is still there
- Each view has its own title and buttons
- It follows the height of each view

## When to use it

- **Use it when:** A choice in a dialog needs a dialog of its own.
- **Use something else when:** People go through steps in order. Use Stepper in a Dialog.

## Usage

```tsx
"use client";

import { Button, DialogStack, ListGroup, RadioGroup } from "kazi-ui";

export function Example() {
  return (
    <DialogStack
      size="small"
      trigger={<Button variant="outline">Crew</Button>}
      views={[
        {
          id: "crew",
          title: "Crew of the Aurora",
          description: "Who is on board tonight.",
          content: ({ open }) => (
            <ListGroup
              variant="plain"
              className="-mx-3.5 w-auto"
              items={[
                {
                  label: "Amira Kato",
                  hint: "Captain",
                  onPress: () => open("role"),
                },
                {
                  label: "Jonas Reed",
                  hint: "Deck",
                  onPress: () => open("role"),
                },
              ]}
            />
          ),
          actions: ({ close }) => <Button onClick={close}>Done</Button>,
        },
        {
          id: "role",
          title: "What they do",
          content: (
            <RadioGroup
              label="Role"
              items={["Captain", "Deck", "Engine"]}
              defaultValue="Deck"
            />
          ),
          actions: ({ open, back }) => (
            <>
              <Button variant="quiet" onClick={() => open("away")}>
                Take off board
              </Button>
              <Button onClick={back}>Save</Button>
            </>
          ),
        },
        {
          id: "away",
          title: "Take them off board?",
          description: "They are told right away.",
          actions: ({ back, close }) => (
            <>
              <Button variant="quiet" onClick={back}>
                Keep
              </Button>
              <Button danger onClick={close}>
                Take off
              </Button>
            </>
          ),
        },
      ]}
    />
  );
}
```

## Examples

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `trigger` | `ReactElement` |  | What opens it, such as a button. Leave it out and use `open` to open it from anywhere. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `note` | `ReactNode` |  | A few quiet words across from the buttons, such as who can see it or a key to press. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How wide it is, up to the width of the screen. |
| `backdrop` | `"dim" \| "blur"` | `"dim"` | What the page behind it does: it dims, or blurs a little too. |
| `enterMotion` | `"rise" \| "grow" \| "fade" \| "expand" \| "none"` | `"rise"` | How it comes in: it rises, grows a little, fades, opens out of what was pressed and goes back into it, or is there at once. A sheet comes from its edge. |
| `enterSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `closeLabel` | `string` | `"Close"` | What the cross is called, for screen readers. |
| `views` | `readonly DialogStackView[]` |  | Every view there is. The first one is the one it opens with. |
| `backLabel` | `string` |  | What the button that goes back is called. |
| `onPathChange` | `(path: readonly string[]) => void` |  | Runs when a view is laid on top or taken away, with all that are open. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<dialog>` does.

## Keyboard

- `Escape`: Take the top one away, or close the last
- `Tab`: Stays in the dialog

[Back to the docs](README.md)
