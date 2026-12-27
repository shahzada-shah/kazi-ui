# Button Group

Related buttons joined into one control.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/button-group-dark.png"><img src="../.github/media/button-group-light.png" alt="Button Group" width="560"></picture>

- Four weights and three sizes, set once for all of them
- Side by side, or under each other
- Icons, counts, and toggles in the same group

## When to use it

- **Use it when:** A few actions belong to the same thing: previous and next, zoom in and out, reply and archive. Keep it to five or fewer.
- **Use something else when:** People pick one and it stays picked. Use Toggle Button Group. If the actions have little to do with each other, leave space between them instead.

## Usage

```tsx
"use client";

import { Button, ButtonGroup } from "kazi-ui";
import { ChevronLeftIcon, ChevronRightIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ButtonGroup label="Pages">
      <Button icon={<ChevronLeftIcon />}>Previous</Button>
      <Button iconEnd={<ChevronRightIcon />}>Next</Button>
    </ButtonGroup>
  );
}
```

## Examples

### Only icons

Leave out the words and give each a name for screen readers.

```tsx
<ButtonGroup label="Text" variant="outline">
  <Button icon={<BoldIcon />} aria-label="Bold" />
  <Button icon={<ItalicIcon />} aria-label="Italic" />
  <Button icon={<UnderlineIcon />} aria-label="Underline" />
</ButtonGroup>
```

### A value in the middle

Set a width on the button that changes, so the others hold still.

```tsx
<ButtonGroup label="Zoom">
  <Button
    icon={<MinusIcon />}
    aria-label="Zoom out"
    onClick={() => setZoom(zoom - 25)}
  />
  <Button className="w-18 tabular-nums" onClick={() => setZoom(100)}>
    {zoom}%
  </Button>
  <Button
    icon={<PlusIcon />}
    aria-label="Zoom in"
    onClick={() => setZoom(zoom + 25)}
  />
</ButtonGroup>
```

### Up and down

For the edge of a map, a canvas or a side panel.

```tsx
<ButtonGroup vertical label="Add">
  <Button icon={<ImageIcon />}>Photos</Button>
  <Button icon={<Video />}>Videos</Button>
</ButtonGroup>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What the buttons have in common, for screen readers. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"soft"` | The surface they share. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `vertical` | `boolean` | `false` | Puts them under each other. |
| `disabled` | `boolean` | `false` | Dims all of them and takes no input. |
| `children` | `ReactNode` |  | The buttons. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: Go to the next button
- `Enter Space`: Press it

[Back to the docs](README.md)
