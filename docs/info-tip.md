# Info Tip

A small "i" button with an explanation.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/info-tip-dark.png"><img src="../.github/media/info-tip-light.png" alt="Info Tip" width="560"></picture>

- Opens with a press, so it works on a phone too
- Room for a link, which a tooltip cannot have
- The button says what it is about

## When to use it

- **Use it when:** A word or a number needs a sentence, and not everyone needs to read it.
- **Use something else when:** Everyone needs it. Write it under the field as a hint.

## Usage

```tsx
import { InfoTip } from "kazi-ui";

export function Example() {
  return (
    <div className="flex items-center gap-1 text-sm font-medium">
      Harbor fee
      <InfoTip title="Harbor fee" href="#fees">
        What the town asks for each boat that stays the night.
      </InfoTip>
    </div>
  );
}
```

## Examples

### Beside a field

The label stays short.

```tsx
<Stat
  label={
    <span className="inline-flex items-center gap-1">
      On time{" "}
      <InfoTip title="On time" align="start">
        Left within five minutes of the plan.
      </InfoTip>
    </span>
  }
  value={96}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What it explains. |
| `title` | `string` |  | What the explanation is about. It is read out as the name of the button too. |
| `href` | `string` |  | A place to read more. |
| `linkLabel` | `string` | `"Read more"` | What the link says. |
| `label` | `string` | `"What is this?"` | What the button is called when there is no title. |
| `side` | `"top" \| "bottom"` | `"top"` | The side it opens on, when there is room. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | The edge it lines up with. |
| `className` | `string` |  | Your own classes for the button. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the button. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Enter, Space`: Open or close it
- `Esc`: Close it

[Back to the docs](README.md)
