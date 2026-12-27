# Device Mockup

A phone frame around a screenshot.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/device-mockup-dark.png"><img src="../.github/media/device-mockup-light.png" alt="Device Mockup" width="560"></picture>

- Drawn with thin lines, so what is on it stands out
- A picture, or a part of your app that works
- Three sizes, all in the same proportions

## When to use it

- **Use it when:** You show an app on a page about it.
- **Use something else when:** The screenshot says enough alone. Use a Figure.

## Usage

```tsx
import { DeviceMockup } from "kazi-ui";

export function Example() {
  return (
    <DeviceMockup src="/photos/dusk.jpg" alt="The app at night" />
  );
}
```

## Examples

### A real screen

Put components on it.

```tsx
<DeviceMockup size="small">
  <div className="grid gap-3 px-3 pt-12">
    <Heading level={3}>Trips</Heading>
    <ListGroup
      size="small"
      items={[
        { label: "North pier", detail: "09:20" },
        { label: "Old town", detail: "09:40" },
      ]}
    />
  </div>
</DeviceMockup>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of a picture of the screen. |
| `alt` | `string` | `""` | What it shows, for screen readers. |
| `children` | `ReactNode` |  | Something of your own on the screen, in place of a picture. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 200, 260 or 320 pixels wide. |
| `hideCamera` | `boolean` | `false` | Leaves out the camera at the top. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
