# Map View

A map with pins, and a list of the same places.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/map-view-dark.png"><img src="../.github/media/map-view-light.png" alt="Map View" width="560"></picture>

- Your own drawing, or map pictures from a company of your choice, in gray
- Drag it, press twice, or use the buttons and the keys
- A pin opens a small panel that stays inside the map
- Pins are gone through with the arrow keys
- The list beside it does the same, for people who do not use a map
- It loads nothing by itself

## When to use it

- **Use it when:** It matters where things are.
- **Use something else when:** People only need an address. Write it, with a link.

## Usage

```tsx
import { MapView } from "kazi-ui";

export function Example() {
  return (
    <MapView
      label="The harbor"
      bounds={{ north: 0.05, south: -0.05, west: 0, east: 0.16 }}
      places={[
        {
          id: "west",
          name: "West Bay",
          lat: 0.012,
          lng: 0.052,
          detail: "Every 30 minutes",
          content: "Tickets, a café and bicycles.",
        },
        {
          id: "north",
          name: "North Pier",
          lat: 0.034,
          lng: 0.128,
          detail: "Every hour",
        },
        {
          id: "island",
          name: "Gull Island",
          lat: -0.016,
          lng: 0.092,
          detail: "In summer",
        },
        {
          id: "south",
          name: "South Lock",
          lat: -0.036,
          lng: 0.128,
          detail: "Three a day",
        },
      ]}
      defaultValue="west"
    >
      <svg
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        fill="currentColor"
        opacity="0.14"
      >
        <path d="M0 0h64l-6 14 8 12-10 16 4 14-16 12-10 32H0Z" />
        <path d="M160 0v100h-38l-6-20 10-14-8-18 14-16-4-18 8-14Z" />
        <path d="M84 62l12-4 6 8-8 8-12-2Z" />
      </svg>
    </MapView>
  );
}
```

## Examples

### The list under it

For a narrow place. Icons can take the place of pins.

```tsx
<MapView
  list="under"
  ratio={2}
  bounds={{ north: 0.05, south: -0.05, west: 0, east: 0.16 }}
  places={[
    {
      id: "food",
      name: "Café",
      lat: 0.01,
      lng: 0.05,
      icon: <CoffeeIcon />,
      detail: "Until six",
    },
    {
      id: "help",
      name: "Help",
      lat: -0.02,
      lng: 0.128,
      icon: <InfoIcon />,
      detail: "All day",
    },
  ]}
>
  <svg
    viewBox="0 0 160 100"
    preserveAspectRatio="none"
    fill="currentColor"
    opacity="0.14"
  >
    <path d="M0 0h64l-6 14 8 12-10 16 4 14-16 12-10 32H0Z" />
    <path d="M160 0v100h-38l-6-20 10-14-8-18 14-16-4-18 8-14Z" />
    <path d="M84 62l12-4 6 8-8 8-12-2Z" />
  </svg>
</MapView>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `places` | `readonly MapPlace[]` | `[]` | The places on it. |
| `value` | `string \| null` |  | The one that is open, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The one that is open at the start. |
| `onValueChange` | `(id: string \| null) => void` |  | Runs when another one opens, or closes. |
| `bounds` | `MapBounds` |  | The area it shows and stays in. Left out, it takes in all places. |
| `children` | `ReactNode` |  | A drawing of that area, such as an `svg`. |
| `tiles` | `string` |  | The address of map pictures, with `{z}`, `{x}` and `{y}` in it. They are shown in gray. |
| `credit` | `ReactNode` |  | Whose map it is. Those who give away map pictures ask for this line. |
| `ratio` | `number` | `1.6` | The width of the map for a height of 1. |
| `list` | `"side" \| "under" \| "none"` | `"side"` | The same places as a list: beside the map where there is room, always under it, or not at all. |
| `steps` | `number` | `5` | How many times it can get twice as large. |
| `label` | `string` | `"Map"` | What it is, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← → ↑ ↓`: Move the map, or go from pin to pin
- `+  −`: Larger, smaller
- `0`: As it was
- `Enter`: Open the place
- `Escape`: Close it

[Back to the docs](README.md)
