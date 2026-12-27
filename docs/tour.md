# Tour

Points at parts of an app one by one and explains them.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tour-dark.png"><img src="../.github/media/tour-light.png" alt="Tour" width="560"></picture>

- Points at anything on the page, and scrolls to it
- Next, back and skip
- The keyboard goes along, and back to where it was
- Escape ends it
- Darkens the rest, or leaves it as it is

## When to use it

- **Use it when:** An app is new to someone, and three to five things explain it.
- **Use something else when:** One thing is new. Use Popover beside it.

## Usage

```tsx
import { Button, Tour } from "kazi-ui";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button id="tour-map" variant="soft">
        Map
      </Button>
      <Button id="tour-tickets" variant="soft">
        Tickets
      </Button>
      <Tour
        trigger={<Button>Show me around</Button>}
        steps={[
          {
            target: "#tour-map",
            title: "Every boat, live",
            content: "Press one to see where it stops.",
          },
          {
            target: "#tour-tickets",
            title: "Your tickets",
            content: "They work without a connection.",
          },
        ]}
      />
    </div>
  );
}
```

## Examples

### Without the shade

The page stays as it is. A step without a place stands in the middle.

```tsx
<Tour
  dim={false}
  trigger={<Button variant="soft">What is new</Button>}
  steps={[
    {
      title: "Night boats are here",
      content: "They leave every hour until 03:00.",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `steps` | `readonly TourStep[]` | `[]` | What it shows, one after the other. |
| `trigger` | `ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>` |  | A button of yours that starts it from the beginning. |
| `open` | `boolean` |  | Whether it runs, when you keep it yourself. |
| `defaultOpen` | `boolean` | `false` | Open at the start. |
| `onOpenChange` | `(open: boolean, finished: boolean) => void` |  | Runs when it starts or ends. `finished` is true once someone went through all of it. |
| `step` | `number` |  | Which step it is at, from 0, when you keep it yourself. |
| `defaultStep` | `number` | `0` | The step it starts with, counted from 0. |
| `onStepChange` | `(step: number) => void` |  | Called with the step it goes to, counted from 0. |
| `dim` | `boolean` | `true` | Darkens the rest of the page. |
| `labels` | `{ next?: string; back?: string; skip?: string; done?: string }` |  | What the buttons say. |
| `className` | `string` |  | Extra classes. They win over the built-in ones. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the outer element. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

[Back to the docs](README.md)
