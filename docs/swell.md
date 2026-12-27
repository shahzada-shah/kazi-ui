# Swell

A ball of liquid glass to stand for an assistant.

<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="../.github/media/swell-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset="../.github/media/swell-light.png"><source media="(prefers-color-scheme: dark)" srcset="../.github/media/swell-dark.webp"><img src="../.github/media/swell-light.webp" alt="Swell" width="560"></picture>

- The mono finish: black glass in the dark, clear glass in the light
- Size, speed and the height of the ripples
- Waves from any side, or from the center

## When to use it

- **Use it when:** Your assistant needs a presence: on a voice screen, at the top of a new chat, or beside its name. Slow it down while it waits, and speed it up while it thinks.
- **Use something else when:** You want to say what an agent is doing. Thinking Orbs has a shape for each kind of work. Keep it to one or two on a screen, since it draws the eye.

## Usage

```tsx
import { Swell } from "kazi-ui";

export function Example() {
  return (
    <Swell size={160} label="Assistant" />
  );
}
```

## Examples

### Waves from any side

Pick a side or a corner, or the center, where they spread as rings. A number works too: it is an angle in degrees, clockwise from the top.

```tsx
<Swell size={120} from="right" />
<Swell size={120} from="bottom" />
<Swell size={120} from="center" />
```

### Waiting and thinking

Change the speed and the height of the ripples as the work changes. A new speed eases in, so nothing jumps.

```tsx
<Swell size={120} speed={0.35} depth={0.6} />
<Swell size={120} speed={2.2} depth={1.4} />
```

### Any size

It is drawn for the size you give it, so the edge stays sharp. All of them share one drawing surface.

```tsx
<Swell size={32} />
<Swell size={56} />
<Swell size={96} />
<Swell size={160} />
```

### Your own style

Place it and style it with Tailwind classes, like any other element.

```tsx
<span className="inline-flex items-center gap-2.5 rounded-full border border-line py-1.5 pr-4 pl-2 text-sm font-medium">
  <Swell size={32} speed={0.5} /> Ask anything
</span>
<Swell
  size={96}
  className="opacity-60 transition-opacity hover:opacity-100"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `number` | `128` | Its width and height in pixels. |
| `speed` | `number` | `1` | How fast the ripples travel. 2 is twice as fast, 0 holds them still, and below 0 they go back. A new speed eases in. |
| `depth` | `number` | `1` | How tall the ripples are, from 0 for a smooth ball to 2. |
| `from` | `SwellOrigin` | `"top-left"` | Where the ripples come from: a side, a corner, or the center, where they spread as rings. A number is an angle in degrees, clockwise from the top. A new place eases in. |
| `label` | `string` |  | What it stands for, such as “Assistant is thinking”. Left out, screen readers skip it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
