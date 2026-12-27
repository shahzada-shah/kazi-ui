# Video

A video in a frame that keeps its shape while it loads.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/video-dark.png"><img src="../.github/media/video-light.png" alt="Video" width="560"></picture>

- The browser's own controls, so every key and subtitle works
- Keeps its shape while it loads
- A caption, and three sizes
- Takes sources and subtitles as you would write them

## When to use it

- **Use it when:** A short film shows it better than words.
- **Use something else when:** It has no sound and only moves a little. Show a picture, and let people start it.

## Usage

```tsx
import { Video } from "kazi-ui";

export function Example() {
  return (
    <Video
      src="/films/harbor.mp4"
      label="A ferry leaves the harbor"
      caption="The 09:20, without sound"
    />
  );
}
```

## Examples

### Subtitles

Add them for everyone who watches without sound.

```tsx
<Video size="small" label="A ferry leaves the harbor">
  <source src="/films/harbor.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="/films/harbor.vtt"
    srcLang="en"
    label="English"
  />
</Video>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `src` | `string` |  | The address of the film. |
| `label` | `string` |  | What it shows, for screen readers. |
| `caption` | `ReactNode` |  | A line under it. |
| `ratio` | `string` | `"16 / 9"` | Its shape, such as `16 / 9`. |
| `size` | `"small" \| "medium" \| "large"` | `"large"` | 320 or 560 pixels wide, or as wide as there is room. |
| `controls` | `boolean` | `true` | Shows the bar to play it with. Without it, play it yourself. |
| `children` | `ReactNode` |  | `source` and `track` elements, such as subtitles. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<video>` does.

## Keyboard

- `Space`: Play or stop
- `← →`: Back or on a few seconds

[Back to the docs](README.md)
