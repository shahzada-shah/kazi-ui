# Thinking Orbs

A dotted orb that shows whether an agent is thinking, working, waiting or done.

<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="../.github/media/thinking-orbs-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset="../.github/media/thinking-orbs-light.png"><source media="(prefers-color-scheme: dark)" srcset="../.github/media/thinking-orbs-dark.webp"><img src="../.github/media/thinking-orbs-light.webp" alt="Thinking Orbs" width="560"></picture>

- Four states: thinking, working, waiting and done
- Plain, pill and glass
- Size, speed, number of dots and your own colors

## When to use it

- **Use it when:** An agent is busy and you want to say with what, in a chat, beside a run or in the middle of an empty page. Change its state as the work moves along, and the same dots flow into the next shape.
- **Use something else when:** You know how much is left. A progress bar says more. For a page or a picture that is still loading, leave a blank shape where it will be.

## Usage

```tsx
import { ThinkingOrbs } from "kazi-ui";

export function Example() {
  return (
    <ThinkingOrbs variant="pill" state="working" label="Running the tests" />
  );
}
```

## Examples

### Your own style

Style it the way you style everything else, with Tailwind classes. Yours win over the built-in ones.

```tsx
<ThinkingOrbs variant="pill" />
<ThinkingOrbs variant="pill" state="working" className="rounded-xl" />
<ThinkingOrbs
  variant="pill"
  state="waiting"
  className="border-transparent bg-foreground/8 font-semibold"
/>
```

### Built-in looks

Or set the options every Kazi UI component has.

```tsx
<ThinkingOrbs variant="glass" size={88} />
<ThinkingOrbs variant="glass" size={88} state="working" motion="lift" />
<ThinkingOrbs variant="pill" state="working" theme="dark" corners="rounded" />
```

### In your colors

Two or three neighboring colors drift slowly across the dots. Pick ones close to each other: far apart, they fight for attention. Without them it stays one color.

```tsx
<ThinkingOrbs size={96} colors={["#a1a1aa", "#52525b"]} />
<ThinkingOrbs size={96} state="waiting" colors={["#d4d4d8", "#71717a"]} />
<ThinkingOrbs
  size={96}
  state="working"
  colors={["#71717a", "#a1a1aa", "#3f3f46"]}
/>
```

### Any size

The number of dots follows the size, so a small one stays clear and a large one stays rich.

```tsx
<ThinkingOrbs size={20} />
<ThinkingOrbs size={40} />
<ThinkingOrbs size={72} />
<ThinkingOrbs size={136} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `state` | `"thinking" \| "working" \| "waiting" \| "done"` | `"thinking"` | What the agent is doing. The dots flow from one shape to the next when it changes. |
| `variant` | `"plain" \| "pill" \| "glass"` | `"plain"` | The orb alone, inside a pill with its label, or inside a ball of glass. |
| `size` | `number` |  | The orb's width and height in pixels, from 16 up. Left out, it is 64, or 28 in a pill. |
| `speed` | `number` | `1` | How fast it moves. 2 is twice as fast, and 0 holds it still. |
| `colors` | ``#${string}`[]` |  | Two or more hex colors that drift across the dots. Left out, they take the text color. |
| `dots` | `number` |  | How many dots it is made of. Left out, it picks a number that suits the size. |
| `label` | `string` |  | What it says. Left out, it names the state, such as “Thinking”. |
| `showLabel` | `boolean` |  | Shows the label. A pill does unless you turn it off. Screen readers get it either way. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

[Back to the docs](README.md)
