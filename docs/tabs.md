# Tabs

Switches between views in the same place.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tabs-dark.png"><img src="../.github/media/tabs-light.png" alt="Tabs" width="560"></picture>

- A line, a track or a quiet mark, which glides from tab to tab
- What they show comes in from the side of its tab
- Beside what they show, or above it
- Scrolls when there is no room, fades where there is more, and keeps the picked one in sight
- Buttons at both sides to go through them, if you like

## When to use it

- **Use it when:** One place has a few parts, and people look at one at a time: the days, the costs and the map of a trip.
- **Use something else when:** People need to compare the parts. Show them together. To change how the same thing is shown, use Toggle Button Group.

## Usage

```tsx
import { Tabs } from "kazi-ui";

export function Example() {
  return (
    <Tabs
      label="Trip"
      items={[
        { label: "Overview", content: <p>Six days along the coast.</p> },
        { label: "Days", detail: "6", content: <p>Start in the old town.</p> },
      ]}
    />
  );
}
```

## Examples

### Only the tabs

Leave out the content, and show it yourself from the value.

```tsx
<Tabs
  variant="track"
  size="small"
  label="Period"
  items={["Day", "Week", "Month"]}
  value={period}
  onValueChange={(period) => console.log(period)}
/>
```

### More than fit

They scroll sideways, and the picked one comes into sight.

```tsx
<Tabs label="Places" items={places} defaultValue="Calendar" />
```

### With a button at each side

They only show when the tabs do not fit.

```tsx
<Tabs arrows label="Places" items={places} />
```

### Keep what was typed

With keep, the others stay in the page while they are hidden.

```tsx
<Tabs
  vertical
  keep
  variant="quiet"
  label="Settings"
  items={[
    {
      label: "Profile",
      content: <Input label="Name" defaultValue="Noor Haddad" />,
    },
    { label: "Team", content: <p>Four people can see your boards.</p> },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What the tabs are of, for screen readers. |
| `items` | `readonly (string \| TabItem)[]` |  | The tabs, with what is in them. |
| `value` | `string` |  | Which one shows, by value. |
| `defaultValue` | `string` |  | Which one shows at the start. Left out, it is the first. |
| `onValueChange` | `(value: string) => void` |  | Runs when another one is picked. |
| `variant` | `"line" \| "track" \| "quiet"` | `"line"` | A line under the words, a track with a raised piece, or a quiet mark behind the words. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `vertical` | `boolean` | `false` | Puts the tabs under each other, beside what they show. |
| `stretch` | `boolean` | `false` | Makes them share the full width equally. |
| `arrows` | `boolean` | `false` | When they do not fit, adds a button at each side to go through them. They always scroll, and fade where there is more. |
| `manual` | `boolean` | `false` | Waits for Enter before the arrow keys change what shows, for tabs that take a while to load. |
| `keep` | `boolean` | `false` | Keeps the others in the page while they are hidden, so what was typed there stays. |
| `panelMotion` | `"slide" \| "fade" \| "none"` | `"slide"` | How what they show comes in: from the side of its tab, as a fade, or at once. |
| `markSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast the mark moves, by name or in milliseconds up to 800. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `← →`: Go to the tab before or after
- `↑ ↓`: The same, when they are under each other
- `Home End`: Go to the first or the last
- `Tab`: Go to what it shows

[Back to the docs](README.md)
