# Article Header

The top of an article: the title, who wrote it, when, and how long it takes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/article-header-dark.png"><img src="../.github/media/article-header-light.png" alt="Article Header" width="560"></picture>

- Reading time from the number of words
- One author or several
- Dates in the language and time zone you pick
- A cover with a caption
- At the side or in the middle

## When to use it

- **Use it when:** A page is one article.
- **Use something else when:** The page lists many articles. Use Post Cards under a plain heading.

## Usage

```tsx
import { ArticleHeader } from "kazi-ui";

export function Example() {
  return (
    <ArticleHeader
      category={{ name: "Notes from the pier", href: "#notes" }}
      title="How a small ferry turns in a narrow harbor"
      summary="Two engines, one rope and a lot of patience. We stood on the bridge for a morning."
      authors={[{ name: "Noor Haddad", href: "#noor" }]}
      date="2027-05-04"
      words={1840}
      cover="/photos/ferry.jpg"
      coverAlt="A ferry on calm water"
      caption="The first boat of the day."
    />
  );
}
```

## Examples

### In the middle

Two authors, and no picture.

```tsx
<ArticleHeader
  align="center"
  title="What the fog taught us"
  authors={[{ name: "Mina Park" }, { name: "Theo Lind" }]}
  date="2027-03-18"
  updated="2027-04-02"
  minutes={6}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Untitled"` | The title of the article. |
| `summary` | `ReactNode` |  | What it is about, in a sentence or two. |
| `category` | `{ name: string; href?: string }` |  | The section it is in. |
| `authors` | `readonly ArticleAuthor[]` |  | Who wrote it. |
| `date` | `string` |  | The day it came out, such as `2027-05-04`. |
| `updated` | `string` |  | The day it was last changed. |
| `minutes` | `number` |  | How many minutes it takes to read. |
| `words` | `number` |  | How many words it has. It works out the minutes from them. |
| `cover` | `ReactNode` |  | A picture under the title: its address, or an element of your own. |
| `coverAlt` | `string` | `""` | What the picture shows. |
| `caption` | `ReactNode` |  | A line under the picture. |
| `align` | `"start" \| "center"` | `"start"` | Starts at the side, or stands in the middle. |
| `actions` | `ReactNode` |  | Buttons at the end of the line with the author, such as one to share. |
| `locale` | `string` |  | The language of the dates. |
| `timeZone` | `string` |  | The time zone of the dates. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<header>` does.

[Back to the docs](README.md)
