# Popover

A small panel attached to the button that opened it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/popover-dark.png"><img src="../.github/media/popover-light.png" alt="Popover" width="560"></picture>

- Opens with a press, a tap or a key
- A title, and whatever you put in it
- Turns to the side with more room, and nothing cuts it off
- Escape and a press outside close it, and Escape gives the focus back

## When to use it

- **Use it when:** A few settings or a little more about one thing, without leaving the page.
- **Use something else when:** It is only a few words. Use Tooltip. For a list of things to do use Dropdown, and for something that needs all attention use Dialog.

## Usage

```tsx
import { Button, Popover } from "kazi-ui";

export function Example() {
  return (
    <Popover title="Share this page" content="Anyone with the link can read it.">
      <Button variant="soft">Share</Button>
    </Popover>
  );
}
```

## Examples

### A small form

Hand content a function, and it gets a way to close the panel.

```tsx
<Popover
  title="Rename"
  content={(close) => (
    <div className="mt-3 grid gap-3">
      <Input aria-label="Name" defaultValue="Harbor" size="small" />
      <Button size="small" onClick={close}>
        Save
      </Button>
    </div>
  )}
>
  <Button variant="outline">Rename</Button>
</Popover>
```

### Where it opens

Above or below, and in line with either edge or the middle.

```tsx
<Popover
  side="top"
  align="center"
  title="Three people"
  content="Noor, Ines and Tom can edit this."
>
  <Button variant="quiet">Who can edit?</Button>
</Popover>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What opens it: one element that can be pressed, such as a Button. |
| `title` | `ReactNode` |  | What the panel is about. It names the panel for screen readers too. |
| `content` | `ReactNode \| (close: () => void) => ReactNode` |  | What is in the panel. A function gets a way to close it. |
| `label` | `string` |  | Names the panel when it has no title. |
| `side` | `"top" \| "bottom"` | `"bottom"` | The side it opens on, when there is room. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | The edge it lines up with. |
| `smooth` | `boolean` | `false` | Grows and shrinks in one calm move when what is in it changes. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `className` | `string` |  | Your own classes for the panel. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Enter`: Open or close it
- `Tab`: Move through what is in it, then on
- `Esc`: Close it and go back to the button

[Back to the docs](README.md)
