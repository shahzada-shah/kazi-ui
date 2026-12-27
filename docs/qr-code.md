# QR Code

A QR code drawn as SVG from any text or link.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/qr-code-dark.png"><img src="../.github/media/qr-code-light.png" alt="QR Code" width="560"></picture>

- Made in the browser: nothing is sent anywhere
- Still reads with a part of it covered
- Words for people who cannot scan it
- Squares or dots, in three sizes
- Dark on light in both modes, which every camera can read

## When to use it

- **Use it when:** Someone goes on from this screen to their phone: a ticket, a sign-in, a network.
- **Use something else when:** They are on the phone already. Use a link.

## Usage

```tsx
import { QrCode } from "kazi-ui";

export function Example() {
  return (
    <QrCode
      value="https://kaziui.com"
      label="Opens kaziui.com"
      caption="Point your camera at it"
    />
  );
}
```

## Examples

### Dots

Softer, and as easy to read.

```tsx
<QrCode
  dots="round"
  size="small"
  value="https://github.com/shahzada-shah/kazi-ui"
  label="Kazi UI on GitHub"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | `""` | What is in it, such as an address. Up to 666 bytes. |
| `label` | `string` |  | Says what it opens, for people who cannot scan it. Left out, it is the value. |
| `caption` | `ReactNode` |  | A line under it. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 128, 176 or 240 pixels wide. |
| `dots` | `"square" \| "round"` | `"square"` | Dots, or squares that touch. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel around it, or none. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

[Back to the docs](README.md)
