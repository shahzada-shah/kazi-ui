# Page Header

The title of a page with its breadcrumb, tabs and buttons.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/page-header-dark.png"><img src="../.github/media/page-header-light.png" alt="Page Header" width="560"></picture>

- The way here, a line of help, and buttons
- Parts of the page as tabs or as links, with how many are in each
- Can stay at the top as a thin bar, and nothing on the page moves for it
- The buttons go under the name when there is no room

## When to use it

- **Use it when:** A page of an app starts, such as its settings.
- **Use something else when:** It is the front page of a site. Use Jumbotron.

## Usage

```tsx
import { Button, PageHeader } from "kazi-ui";

export function Example() {
  return (
    <PageHeader
      title="North pier"
      description="Boats, tickets and people at this pier."
      breadcrumb={[{ label: "Piers", href: "#piers" }, { label: "North pier" }]}
      actions={
        <>
          <Button size="small" variant="soft">
            Export
          </Button>
          <Button size="small">Add a boat</Button>
        </>
      }
      tabs={[
        { label: "Boats", count: 12 },
        { label: "Tickets", count: 1840 },
        { label: "People" },
      ]}
    />
  );
}
```

## Examples

### Parts that are pages

The tabs are links.

```tsx
<PageHeader
  level={2}
  title="Settings"
  tab="keys"
  tabs={[
    { label: "Profile", href: "#profile" },
    { label: "Keys", value: "keys", href: "#keys", count: 3 },
    { label: "People", href: "#people" },
  ]}
/>
```

### Stays at the top

Scroll it.

```tsx
<div
  tabIndex={0}
  role="region"
  aria-label="A page"
  className="h-72 w-full overflow-y-auto rounded-xl border border-line bg-surface px-5"
>
  <PageHeader
    compact
    level={2}
    className="pt-5"
    title="Timetable"
    description="Every boat this week."
    actions={<Button size="small">Add a boat</Button>}
    tabs={[
      { label: "This week", count: 48 },
      { label: "Next week", count: 51 },
    ]}
  />
  <Skeleton shape="list" rows={9} className="py-5" />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | The name of the page. |
| `description` | `ReactNode` |  | A line under the name. |
| `breadcrumb` | `readonly BreadcrumbItem[]` |  | The way to this page. |
| `actions` | `ReactNode` |  | What people can do here, such as two Buttons. |
| `tabs` | `readonly PageHeaderTab[]` |  | The parts of the page. |
| `tab` | `string` |  | Which part shows, by value. |
| `defaultTab` | `string` |  | Which part shows at the start. |
| `onTabChange` | `(value: string) => void` |  | Runs when someone picks another part. |
| `compact` | `boolean` | `false` | Stays at the top as a thin bar once people scroll past it. |
| `level` | `1 \| 2 \| 3` | `1` | Which heading it is in the page. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<header>` does.

[Back to the docs](README.md)
