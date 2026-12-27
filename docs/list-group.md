# List Group

A list of rows to open, press or read.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/list-group-dark.png"><img src="../.github/media/list-group-light.png" alt="List Group" width="560"></picture>

- Rows that are links, buttons or only text
- Icons, a second line, and facts at the end
- One that is open, and some that are off
- Rows with an id open when they come and close when they go
- One quiet surface that glides to the row someone points at
- A card, only lines, or nothing around them

## When to use it

- **Use it when:** People go through a short list and open one: settings, files, members.
- **Use something else when:** The rows have several columns to compare. Use Table. To pick one for a form, use Radio Group or Dropdown.

## Usage

```tsx
import { ListGroup } from "kazi-ui";
import { BellIcon, CreditCardIcon, UserIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <ListGroup
      label="Settings"
      items={[
        {
          label: "Profile",
          hint: "Your name and picture",
          icon: <UserIcon />,
          href: "#profile",
        },
        {
          label: "Alerts",
          hint: "What we tell you about",
          icon: <BellIcon />,
          href: "#alerts",
          detail: "3",
        },
        {
          label: "Billing",
          hint: "Only owners can open this",
          icon: <CreditCardIcon />,
          href: "#billing",
          disabled: true,
        },
      ]}
    />
  );
}
```

## Examples

### One is open

Beside the thing it opens.

```tsx
<ListGroup
  variant="plain"
  label="Folders"
  items={[
    { label: "Inbox", href: "#inbox", detail: "12", selected: true },
    { label: "Drafts", href: "#drafts", detail: "2" },
    { label: "Sent", href: "#sent" },
  ]}
/>
```

### Something at the end

It works on its own, apart from the row.

```tsx
<ListGroup
  label="Alerts"
  items={[
    {
      label: "Mentions",
      hint: "When someone writes your name",
      end: <Switch aria-label="Mentions" defaultChecked />,
    },
    {
      label: "News",
      hint: "Once a month",
      end: <Switch aria-label="News" />,
    },
  ]}
/>
```

### Rows that come and go

With an id of its own, a row opens as it comes and closes as it goes.

```tsx
export function Stops() {
  const [stops, setStops] = useState(["Old town", "Market", "Lighthouse"]);
  return (
    <ListGroup
      label="Stops"
      items={stops.map((stop) => ({
        id: stop,
        label: stop,
        end: (
          <Button
            size="small"
            variant="quiet"
            onClick={() => setStops(stops.filter((other) => other !== stop))}
          >
            Remove
          </Button>
        ),
      }))}
    />
  );
}
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly ListGroupItem[]` | `[]` | The rows. Each is a link, a button, or only something to read. |
| `label` | `string` |  | What the rows have in common, for screen readers. |
| `variant` | `"card" \| "line" \| "plain"` | `"card"` | One card around all rows, only lines between them, or nothing. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large the rows are. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ul>` does.

## Keyboard

- `Tab`: Go to the next row
- `Enter`: Open it

[Back to the docs](README.md)
