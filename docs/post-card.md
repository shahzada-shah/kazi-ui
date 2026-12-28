# Post Card

An article in a list, with its picture, title and first lines.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/post-card-dark.png"><img src="../.github/media/post-card-light.png" alt="Post Card" width="560"></picture>

- The picture over the words, beside them, or large
- All of it can be pressed, but it is one link
- Long texts are cut after two lines
- Level of the title to fit your page

## When to use it

- **Use it when:** People pick what to read next.
- **Use something else when:** There are dozens, and titles are enough. Use a Post Archive.

## Usage

```tsx
import { PostCard } from "kazi-ui";

export function Example() {
  return (
    <PostCard
      href="#ferry"
      category="Notes"
      title="How a small ferry turns in a narrow harbor"
      summary="Two engines, one rope and a lot of patience. We stood on the bridge for a morning."
      image="/photos/ferry.jpg"
      authors={[{ name: "Noor Haddad" }]}
      date="2027-05-04"
      minutes={8}
    />
  );
}
```

## Examples

### In a list

The picture at the side.

```tsx
<PostCard
  layout="row"
  href="#fog"
  title="What the fog taught us"
  summary="Eleven mornings without a view, and what we listened for."
  image="/photos/fog.jpg"
  date="2027-03-18"
  minutes={6}
/>
<PostCard
  layout="row"
  href="#lamps"
  title="New lamps for the old pier"
  summary="They are warmer, they look down, and the birds came back."
  image="/photos/dusk.jpg"
  date="2027-02-09"
  minutes={4}
/>
```

### The one that matters most

Large, beside its words where there is room.

```tsx
<PostCard
  layout="featured"
  href="#ferry"
  category="Notes"
  title="How a small ferry turns in a narrow harbor"
  summary="Two engines, one rope and a lot of patience. We stood on the bridge for a morning."
  image="/photos/pier.jpg"
  authors={[{ name: "Noor Haddad" }]}
  date="2027-05-04"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `"Untitled"` | The title of the article. |
| `href` | `string` |  | Where it is. All of the card leads there. |
| `summary` | `ReactNode` |  | The first lines, or what it is about. |
| `category` | `string` |  | The section it is in. |
| `authors` | `readonly ArticleAuthor[]` |  | Who wrote it. |
| `date` | `string` |  | The day it came out, such as `2027-05-04`. |
| `minutes` | `number` |  | How many minutes it takes to read. |
| `image` | `ReactNode` |  | A picture: its address, or an element of your own. |
| `layout` | `"stacked" \| "row" \| "featured"` | `"stacked"` | The picture over the words, beside them, or large for the one that matters most. |
| `level` | `2 \| 3 \| 4` | `3` | The level of its title in the outline of the page. |
| `locale` | `string` |  | The language of the dates. |
| `timeZone` | `string` |  | The time zone of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<article>` does.

[Back to the docs](README.md)
