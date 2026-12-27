# Dialog

A window over the page, in the center, at the side or from the bottom.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/dialog-dark.png"><img src="../.github/media/dialog-light.png" alt="Dialog" width="560"></picture>

- In the middle, along the side, or as a sheet from the bottom
- Keeps the keyboard inside, and gives it back afterward
- Long ones scroll between the title and the buttons
- Can be locked until there is an answer
- Can open out of the card or button that was pressed, and go back into it

## When to use it

- **Use it when:** One thing has to be done or decided before going on, such as inviting someone or deleting something.
- **Use something else when:** It is only news. Use Toast. For a few choices beside a button, use Dropdown.

## Usage

```tsx
"use client";

import { Button, Dialog, Input } from "kazi-ui";

export function Example() {
  return (
    <Dialog
      trigger={<Button>Invite people</Button>}
      title="Invite people"
      description="They can read everything in this project."
      note="4 people can see it"
      actions={(close) => <Button onClick={close}>Send</Button>}
    >
      <Input label="Email" type="email" />
    </Dialog>
  );
}
```

## Examples

### Open it from anywhere

Keep the state yourself, and close it when the form is sent.

```tsx
<Button variant="soft" onClick={() => setOpen(true)}>
  Rename
</Button>
<Dialog
  open={open}
  onOpenChange={(open) => console.log(open)}
  size="small"
  title="Rename the board"
>
  <form className="grid gap-4" onSubmit={save}>
    <Input aria-label="Name" defaultValue="Summer route" />
    <Button type="submit">Save</Button>
  </form>
</Dialog>
```

### Needs an answer

Locked, it has no cross, and neither Escape nor a press outside closes it. Say on the buttons what will happen.

```tsx
<Dialog
  locked
  size="small"
  trigger={
    <Button variant="soft" danger>
      Delete
    </Button>
  }
  title="Delete this board?"
  description="This cannot be undone."
  actions={(close) => (
    <>
      <Button variant="quiet" onClick={close}>
        Keep it
      </Button>
      <Button danger onClick={remove}>
        Delete
      </Button>
    </>
  )}
/>
```

### Out of a card

It opens out of what was pressed, and goes back into it.

```tsx
<Dialog
  enterMotion="expand"
  title="Bay line"
  description="Every 20 minutes, from 06:20 to midnight."
  trigger={<Button variant="outline">Bay line</Button>}
>
  <DescriptionList
    items={[
      { term: "From", detail: "North Pier" },
      { term: "To", detail: "Island" },
    ]}
  />
</Dialog>
```

### Along the side

For settings and details. On a phone it takes almost the full width.

```tsx
<Dialog
  placement="side"
  size="small"
  trigger={<Button variant="soft">Settings</Button>}
  title="Settings"
>
  <Switch side="end" label="Notifications" defaultChecked />
</Dialog>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `trigger` | `ReactElement` |  | What opens it, such as a button. Leave it out and use `open` to open it from anywhere. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `title` | `ReactNode` |  | What it is about. A screen reader says it first. |
| `description` | `ReactNode` |  | A quieter line under the title. |
| `children` | `Inside` |  | What is in it. As a function it gets `close`. |
| `actions` | `Inside` |  | The buttons at the bottom. As a function it gets `close`. |
| `note` | `ReactNode` |  | A few quiet words across from the buttons, such as who can see it or a key to press. |
| `placement` | `"center" \| "side" \| "bottom"` | `"center"` | In the middle, along the side, or up from the bottom as a sheet. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How wide it is, up to the width of the screen. |
| `locked` | `boolean` | `false` | Takes the cross away, and keeps Escape and a press outside from closing it. For something that needs an answer. |
| `backdrop` | `"dim" \| "blur"` | `"dim"` | What the page behind it does: it dims, or blurs a little too. |
| `enterMotion` | `"rise" \| "grow" \| "fade" \| "expand" \| "none"` | `"rise"` | How it comes in: it rises, grows a little, fades, opens out of what was pressed and goes back into it, or is there at once. A sheet comes from its edge. |
| `enterSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `smooth` | `boolean` |  | Grows and shrinks in one calm move when what is in it changes. |
| `closeLabel` | `string` | `"Close"` | What the cross is called, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<dialog>` does.

## Keyboard

- `Esc`: Close it, unless it is locked
- `Tab`: Go to the next thing in it, and around

[Back to the docs](README.md)
