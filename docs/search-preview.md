# Search Preview

How a page looks in a search, and whether its texts fit.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/search-preview-dark.png"><img src="../.github/media/search-preview-light.png" alt="Search Preview" width="560"></picture>

- The title, the address and the description, cut where a search engine cuts
- Says when a text is missing, short or too long
- The words someone searched for are bold
- As on a phone, or as on a computer

## When to use it

- **Use it when:** People write the title and the description of a page.
- **Use something else when:** You show a link to people who read. Use a Link Preview.

## Usage

```tsx
import { SearchPreview } from "kazi-ui";

export function Example() {
  return (
    <SearchPreview
      url="https://bayline.example/timetable/summer"
      site="Bay line"
      title="Summer timetable for the island ferry"
      description="Boats leave the north pier every 20 minutes from 7:40 to 22:00. See all times, prices and what to do when it is foggy."
      query="island ferry"
    />
  );
}
```

## Examples

### Too long

It is cut at a word, and the count says by how much.

```tsx
<SearchPreview
  device="phone"
  url="https://bayline.example/prices"
  title="Prices for short trips, long trips, day tickets, bikes and dogs on all boats"
  description="From $4."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `""` | The title of the page. |
| `description` | `string` | `""` | Its description. |
| `url` | `string` | `"example.com"` | Its address. |
| `site` | `string` |  | The name of the site. Left out, it is the start of the address. |
| `icon` | `ReactNode` |  | The small picture beside the name. |
| `query` | `string` |  | What someone searched for. Those words are bold. |
| `device` | `"phone" \| "computer"` | `"computer"` | As wide as on a phone, or as on a computer. |
| `limits` | `{ title?: number; description?: number }` |  | How many characters fit, for the title and the description. |
| `hideLengths` | `boolean` | `false` | Leaves out how long the two are. |
| `labels` | `{ title?: string; description?: string; noTitle?: string; noDescription?: string }` |  | What it says in place of what is missing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
