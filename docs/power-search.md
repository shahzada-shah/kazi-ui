# Power Search

A search field that understands filters such as status:open.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/power-search-dark.png"><img src="../.github/media/power-search-light.png" alt="Power Search" width="560"></picture>

- Suggests the filters, and then what each can be
- A finished filter turns into a tag that can be changed
- A panel to build one by choosing
- The keyboard goes through the tags
- Words that are no filter stay words
- A label, a hint and an error, read out as they change

## When to use it

- **Use it when:** People know what they look for, and there is a lot of it.
- **Use something else when:** There are a few filters that everyone uses. Use Filter Chips.

## Usage

```tsx
import { PowerSearch } from "kazi-ui";

export function Example() {
  return (
    <PowerSearch
      label="Trips"
      facets={[
        {
          key: "status",
          label: "Status",
          options: ["open", "delayed", "canceled"],
        },
        { key: "pier", label: "Pier", options: ["north", "west", "old harbor"] },
        { key: "captain", label: "Captain" },
      ]}
      defaultValue={{ tokens: [{ key: "status", value: "delayed" }], text: "" }}
    />
  );
}
```

## Examples

### Only typing

Without the panel.

```tsx
<PowerSearch
  hideBuilder
  aria-label="Boats"
  facets={[{ key: "size", options: ["small", "large"] }, { key: "name" }]}
  placeholder="size:large, or a name"
  className="max-w-sm"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` |  | What goes in it. |
| `hint` | `ReactNode` |  | A line under it that helps. |
| `error` | `ReactNode` |  | What is wrong with it. It takes the place of the hint, and is read out. |
| `variant` | `"outline" \| "soft" \| "quiet"` |  | Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. Each is as tall as a button of that size. |
| `errorMotion` | `"nudge" \| "none"` |  | How it says no: a small nudge to the side when an error comes in, or nothing. |
| `facets` | `readonly SearchFacet[]` | `[]` | What people can filter by. |
| `value` | `PowerSearchValue<Token>` |  | The filters and the free words, when you keep them yourself. |
| `defaultValue` | `PowerSearchValue<Token>` |  | What is in it at the start. |
| `onValueChange` | `(value: PowerSearchValue<Token>) => void` |  | Called on every change. |
| `onSearch` | `(value: PowerSearchValue<Token>) => void` |  | Runs on Enter, with everything in it. |
| `hideBuilder` | `boolean` | `false` | Leaves out the button that builds a filter by choosing. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<input>` does.

## Keyboard

- `↑  ↓`: Go through the suggestions
- `←`: From the start of the field to the tags
- `Enter`: Change a tag, or search
- `Backspace`: Take a tag away
- `Esc`: Close the suggestions

[Back to the docs](README.md)
