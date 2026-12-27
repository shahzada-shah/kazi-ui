# Flock

Thousands of points that gather into a shape you choose.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/flock-dark.png"><img src="../.github/media/flock-light.png" alt="Flock" width="560"></picture>

- The sphere and the ribbon, and the flow from one to the other
- Progress: the shape builds itself from dust as the work gets done
- How many points, how wide they are, the speed and the zoom
- A dark surface of its own, so it also looks right on a light page

## When to use it

- **Use it when:** People wait for something worth watching, such as an import or a first setup. You have a few groups and want to show how many are in each and what moved. Or a page needs one thing to look at, such as a landing page or an empty space.
- **Use something else when:** The place for it has to stay light: it is made for dark and has no light mode. People have to compare numbers closely or see them over time, which a bar chart or a table does better. A short wait only needs a small spinner. Use one on a screen. To say what an agent is doing, use Thinking Orbs.

## Usage

```tsx
import { Flock } from "kazi-ui";

export function Example() {
  return (
    <Flock className="h-96" />
  );
}
```

## Examples

### Two shapes

Change the shape and the points flow from one to the other. A change of mind on the way is fine: they turn around from where they are.

```tsx
<Flock shape="sphere" className="h-64 w-64" />
<Flock shape="ribbon" className="h-64 w-80" />
```

### Progress

Give it a number from 0 to 1 and it builds from the bottom up. With a label, screen readers hear how far it is. Say it in words beside it too.

```tsx
<Flock progress={0.35} label="Importing your files" className="h-64 w-64" />
<Flock progress={0.7} label="Setting up your space" className="h-64 w-64" />
```

### Few or many

Left out, it picks a number that suits its size. Fewer and wider points look calmer, and many small ones look like dust.

```tsx
<Flock points={900} dot={2.4} className="h-64 w-64" />
<Flock points={16000} dot={1} className="h-64 w-64" />
```

### Behind your words

It fills the box you give it. Zoom in to let it run past the edges, and turn it down with an opacity class so the words stay easy to read. The section is dark as well, since light points need it.

```tsx
<section className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141414] py-24 text-center text-white">
  <Flock
    shape="ribbon"
    zoom={2.4}
    speed={0.5}
    className="absolute inset-0 h-full bg-transparent opacity-30"
  />
  <h2 className="relative text-3xl font-medium tracking-tight">
    Every run in one place
  </h2>
</section>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `shape` | `"sphere" \| "ribbon"` | `"sphere"` | What the points gather into. They flow from one shape to the next when it changes. |
| `points` | `number` |  | How many points there are, up to 24,000. Left out, it picks a number that suits the size. |
| `dot` | `number` |  | How wide a point is, in pixels. Left out, it suits the shape. |
| `speed` | `number` | `1` | How fast it turns. 2 is twice as fast, and 0 holds it still. A new speed eases in. |
| `zoom` | `number` | `1` | How much of the box it fills. Above 1 it runs past the edges. |
| `progress` | `number` |  | How far along something is, from 0 to 1. The shape builds itself from dust, from the bottom up. With a label, screen readers hear how far it is. |
| `label` | `string` |  | What it stands for, such as “Our network”. Left out, screen readers skip it. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
