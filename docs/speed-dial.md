# Speed Dial

A floating button that opens a few actions.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/speed-dial-dark.png"><img src="../.github/media/speed-dial-light.png" alt="Speed Dial" width="560"></picture>

- Three to six things to do, closest first
- Names beside them under the pointer, and for screen readers
- In the corner of the screen, or where you put it
- Arrow keys, and Escape to close it

## When to use it

- **Use it when:** A phone screen has one main place to start things, such as a new note, photo or list.
- **Use something else when:** There is only one thing to do. Use Button. On a wide screen a Dropdown is easier to read.

## Usage

```tsx
import { SpeedDial } from "kazi-ui";
import { CameraIcon, EditIcon, MapPinIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <div className="flex h-56 items-end justify-center">
      <SpeedDial
        placement="inline"
        label="Add"
        actions={[
          { label: "Note", icon: <EditIcon /> },
          { label: "Photo", icon: <CameraIcon /> },
          { label: "Place", icon: <MapPinIcon /> },
        ]}
      />
    </div>
  );
}
```

## Examples

### Smaller

With an icon of your own.

```tsx
<div className="pt-28">
  <SpeedDial
    placement="inline"
    size="medium"
    variant="outline"
    label="Share"
    icon={<ShareIcon />}
    actions={[
      { label: "Copy the link", icon: <LinkIcon /> },
      { label: "Send it", icon: <SendIcon /> },
    ]}
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `actions` | `readonly SpeedDialAction[]` | `[]` | Three to six things to do. The first one is closest to the button. |
| `label` | `string` | `"Actions"` | What the button is called, for screen readers. |
| `icon` | `ReactNode` |  | The icon on it. It makes an eighth of a turn when it opens, so a plus becomes a cross. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"solid"` | How the button looks. |
| `size` | `"small" \| "medium" \| "large"` | `"large"` | How large it is. |
| `placement` | `"corner" \| "inline"` | `"corner"` | Stays in the corner of the screen, or where you put it. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens or closes. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter`: Open or close it
- `↑`: Open it and go to the first one
- `↑ ↓`: Move through them
- `Esc`: Close it and go back to the button

[Back to the docs](README.md)
