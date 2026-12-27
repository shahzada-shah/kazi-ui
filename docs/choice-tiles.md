# Choice Tiles

Large option cards with a title and a description.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/choice-tiles-dark.png"><img src="../.github/media/choice-tiles-light.png" alt="Choice Tiles" width="560"></picture>

- A title, a hint, an icon and a price
- Pick one, or pick several
- Real radio buttons and check boxes, so forms and keys work
- As many beside each other as there is room for

## When to use it

- **Use it when:** Two to six choices matter enough to be explained: a plan, a ticket.
- **Use something else when:** The words say it all. Use Radio Group.

## Usage

```tsx
import { ChoiceTiles } from "kazi-ui";
import { CalendarIcon, SunIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ChoiceTiles
      label="Ticket"
      defaultValue="Day"
      items={[
        {
          title: "Day",
          hint: "Every line until midnight",
          detail: "$12",
          icon: <SunIcon />,
        },
        {
          title: "Month",
          hint: "Every line, bikes too",
          detail: "$64",
          icon: <CalendarIcon />,
        },
      ]}
    />
  );
}
```

## Examples

### Several

Without icons, the title goes beside the mark.

```tsx
<ChoiceTiles
  mode="multiple"
  label="Extras"
  defaultValue={["Bike"]}
  items={[
    { title: "Bike", hint: "On the lower deck" },
    { title: "Breakfast", hint: "Until 10:00" },
    { title: "Cabin", hint: "Taken for today", disabled: true },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly ChoiceTile[]` | `[]` | The options, with what each one says. |
| `mode` | `"single" \| "multiple"` |  | Pick one, or pick several. |
| `value` | `Mode extends "multiple" ? string[] : string \| null` |  | What is picked. A list when there can be several. |
| `defaultValue` | `Mode extends "multiple" ? string[] : string \| null` |  | What is picked at the start. |
| `onValueChange` | `(value: Mode extends "multiple" ? string[] : string) => void` |  | Runs on every change. |
| `minWidth` | `number` | `160` | How narrow a tile can get before the next one goes on a new line, in pixels. |
| `name` | `string` |  | The name of the value in a form. |
| `required` | `boolean` |  | It has to be filled in. |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `className` | `string` |  | Your own classes. They win over the built-in ones. |
| `style` | `CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

[Back to the docs](README.md)
