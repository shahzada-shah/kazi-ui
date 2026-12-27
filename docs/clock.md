# Clock

An analog or digital clock for any time zone.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/clock-dark.png"><img src="../.github/media/clock-light.png" alt="Clock" width="560"></picture>

- With numbers, or with hands
- Any place in the world, with its name and how far it is from world time
- More places in rows: what time it is there, and whether it is tomorrow
- Seconds, and twelve or twenty-four hours
- It does not jump when the page loads

## When to use it

- **Use it when:** People work with others far away.
- **Use something else when:** It counts down to something. Use Countdown.

## Usage

```tsx
import { Clock } from "kazi-ui";

export function Example() {
  return (
    <Clock
      zone="Africa/Nairobi"
      label="Nairobi"
      offset
      cities={[
        { label: "New York", zone: "America/New_York" },
        { label: "Tokyo", zone: "Asia/Tokyo" },
        { label: "Auckland", zone: "Pacific/Auckland" },
      ]}
    />
  );
}
```

## Examples

### With hands

And a quiet hand for the seconds.

```tsx
<Clock variant="analog" seconds zone="Europe/Lisbon" label="Lisbon" />
<Clock
  variant="analog"
  size="small"
  zone="Asia/Kolkata"
  label="Mumbai"
  offset
/>
```

### Large, with seconds

The numbers keep their place.

```tsx
<Clock size="large" seconds hours={24} />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"digital" \| "analog"` | `"digital"` | With numbers, or with hands. |
| `zone` | `string` |  | Where it is, such as `Africa/Nairobi`. Left out, it is where people are. |
| `label` | `string` |  | What stands under it, such as the city. |
| `offset` | `boolean` | `false` | Shows how far it is from the world time, such as `UTC+3`. |
| `seconds` | `boolean` | `false` | Shows the seconds. |
| `hours` | `12 \| 24` |  | Twelve hours, or twenty-four. Left out, the language decides. |
| `cities` | `readonly ClockCity[]` | `[]` | Other places, one row each. They say how many hours lie between. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `now` | `number` |  | Stops it at this time, in milliseconds. |
| `locale` | `string` | `"en-US"` | The language it is written in. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
