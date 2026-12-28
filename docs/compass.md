# Compass

Which way someone looks, and what stands around.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/compass-dark.png"><img src="../.github/media/compass-light.png" alt="Compass" width="560"></picture>

- A strip that turns the short way around
- Marks for places, with how far they are
- What is out of view waits at the edge it is on
- The eight directions in any language
- A screen reader hears how far to turn for each place

## When to use it

- **Use it when:** Someone moves through a map and has to find a place.
- **Use something else when:** The place on the map matters more than the way to it. Use a Map View.

## Usage

```tsx
import { Compass } from "kazi-ui";

export function Example() {
  return (
    <Compass
      heading={38}
      marks={[
        { id: "camp", label: "Camp", bearing: 31, distance: "240 m" },
        { id: "bridge", label: "Bridge", bearing: 78, distance: "1.1 km" },
        { id: "car", label: "Car", bearing: 205 },
      ]}
    />
  );
}
```

## Examples

### Turn around

From 350 to 10 is twenty degrees, and not the whole way back.

```tsx
const [heading, setHeading] = useState(350);

<Compass
  heading={heading}
  marks={[{ id: "pier", label: "Pier", bearing: 5 }]}
/>
<div className="flex justify-center gap-2">
  <Button
    size="small"
    variant="soft"
    onClick={() => setHeading(heading - 20)}
  >
    Left
  </Button>
  <Button
    size="small"
    variant="soft"
    onClick={() => setHeading(heading + 20)}
  >
    Right
  </Button>
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `heading` | `number` | `0` | Which way someone looks, in degrees from north. |
| `marks` | `readonly CompassMark[]` | `[]` | What stands around. What is out of view waits at the edge. |
| `span` | `number` | `140` | How many degrees it shows. |
| `label` | `string` | `"Compass"` | What it is, for screen readers. |
| `hideHeading` | `boolean` | `false` | Leaves out the number under it. |
| `directions` | `readonly string[]` | `WAYS` | What the eight directions are called, from north to the right. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
