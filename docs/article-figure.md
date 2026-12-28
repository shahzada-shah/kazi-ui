# Article Figure

A picture or a chart in an article, with a number, a caption and a credit.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/article-figure-dark.png"><img src="../.github/media/article-figure-light.png" alt="Article Figure" width="560"></picture>

- Pictures, charts, tables or code
- The caption under it, or beside it where there is room
- A number the text can name
- A credit for who made it

## When to use it

- **Use it when:** The text talks about something people have to see.
- **Use something else when:** It is only decoration. Then it needs no caption.

## Usage

```tsx
import { ArticleFigure } from "kazi-ui";

export function Example() {
  return (
    <ArticleFigure
      src="/photos/pier.jpg"
      alt="The pier in the morning"
      number="Figure 1"
      caption="The old pier, before the lamps were changed."
      credit="Theo Lind"
      ratio="16 / 9"
    />
  );
}
```

## Examples

### Beside it

The caption goes under it on a phone.

```tsx
<ArticleFigure
  captionAt="beside"
  src="/photos/dusk.jpg"
  alt="The bay in the evening"
  ratio="3 / 2"
  number="Figure 2"
  caption="The same view in the evening."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | What it shows, when it is not a picture: a chart, a table, some code. |
| `src` | `string` |  | The address of a picture. |
| `alt` | `string` | `""` | What the picture shows, for people who cannot see it. |
| `caption` | `ReactNode` |  | What to know about it. |
| `number` | `ReactNode` |  | Its number, such as `Figure 2`, so the text can name it. |
| `credit` | `ReactNode` |  | Who made it. |
| `captionAt` | `"below" \| "beside"` | `"below"` | The words under it, or beside it where there is room. |
| `ratio` | `string` |  | The shape of the picture, such as `3 / 2`. |
| `framed` | `boolean` | `false` | Puts what it shows on a surface with some room around it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<figure>` does.

[Back to the docs](README.md)
