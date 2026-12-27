# Typography

Headings, text, quotes and links in matching styles.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/typography-dark.png"><img src="../.github/media/typography-light.png" alt="Typography" width="560"></picture>

- Heading: 32, 20 or 16 pixels, apart from its level in the outline
- Paragraph: 14 pixels, or 15 for longer reading
- Text: lead, muted, small, strong and mono
- Text Link: a line under the pointer, and a sign when it opens a new tab
- Blockquote: a thin line at the start, and who said it
- Figure: a picture with a caption, in any shape
- List and Description List: dots, numbers, checks, or names and what they are
- A close grid for keys and values, with a link or a button to copy in a row
- Hr: a thin line, with a word in it if you like

## When to use it

- **Use it when:** People read: an article, a help page, a changelog, or a few lines in a card.
- **Use something else when:** The words belong to a control. Input, Checkbox and the others bring their own label and hint.

## Usage

```tsx
import { Heading, Paragraph, TextLink, Typography } from "kazi-ui";

export function Example() {
  return (
    <Typography>
      <Heading level={2} size="page">
        A calmer harbor
      </Heading>
      <Paragraph size="large">
        Ferries leave every twenty minutes, and nobody waits in line.{" "}
        <TextLink href="#times">See the times</TextLink>
      </Paragraph>
    </Typography>
  );
}
```

## Examples

### Headings

The level is for the outline of the page. The size is for the eye.

```tsx
<Heading level={2} size="page">
  Page
</Heading>
<Heading level={3} size="section">
  Section
</Heading>
<Heading level={4}>A part of one</Heading>
```

### Paragraphs

Use the larger one when there is more than a few lines.

```tsx
<Paragraph size="large">
  The larger one, for an article or a help page that people read from top to
  bottom.
</Paragraph>
<Paragraph muted>
  The usual one, a step back, for a line beside something that matters more.
</Paragraph>
```

### Inside a line

Small helpers for a few words.

```tsx
<Paragraph>
  <Text variant="strong">Strong</Text>, <Text>muted</Text>,{" "}
  <Text variant="mono">npm test</Text> and <Text variant="small">small</Text>.
</Paragraph>
<Text variant="lead">A lead opens a page and says what it is about.</Text>
```

### Links

One that opens a new tab has a sign, and a screen reader says it.

```tsx
<TextLink href="#rules" underline="always">
  The rules
</TextLink>
<TextLink href="https://github.com/shahzada-shah/kazi-ui" external>
  Kazi UI on GitHub
</TextLink>
```

### A quote

With who said it, and the address if there is one.

```tsx
<Blockquote cite="From the design notes">
  Take things away until it stops working. Then put the last one back.
</Blockquote>
```

### A picture

What does not fit the ratio is cut off.

```tsx
<Figure
  ratio="16 / 9"
  caption="The pier in the morning."
  alt="A gray pier under a pale sky"
  src="/photos/pier.jpg"
/>
```

### Lists

Numbers only when the order matters.

```tsx
<List items={["Pack light", "Bring a coat"]} />
<List variant="numbers" items={["Buy a ticket", "Find your seat"]} />
<List variant="checks" items={["Free for bikes", "Dogs are welcome"]} />
<DescriptionList
  items={[
    { term: "Leaves", detail: "Every twenty minutes" },
    { term: "Takes", detail: "Half an hour" },
  ]}
/>
```

### Keys and values

The names line up, and so do the numbers. A row can be copied or lead somewhere.

```tsx
<DescriptionList
  variant="grid"
  className="max-w-md"
  items={[
    { term: "Ticket", detail: "KZ-20814", copy: true },
    { term: "Boat", detail: "Heron", href: "#heron" },
    { term: "Leaves", detail: "2026-06-24 09:20" },
    { term: "Paid", detail: "$48.00" },
    { term: "Key", detail: "pk_9f2c…71aa", copy: "pk_9f2c41d871aa" },
  ]}
/>
```

### A line

Only where space alone does not do it.

```tsx
<Hr />
<Hr label="or" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | Headings, paragraphs and the rest, one under the other. |
| `gap` | `"small" \| "medium" \| "large"` | `"medium"` | The space between them. A heading gets more above it than below. |
| `narrow` | `boolean` | `true` | Keeps lines short enough to read. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

### Heading

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `level` | `1 \| 2 \| 3 \| 4` | `2` | Its place in the outline of the page. |
| `size` | `"page" \| "section" \| "small"` |  | 32 pixels for a page, 20 for a section, 16 for a part of one. Left out, it follows the level. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<h2>` does.

### Paragraph

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `"medium" \| "large"` | `"medium"` | 14 pixels, or 15 for longer reading. |
| `muted` | `boolean` | `false` | Quieter, for text beside something that matters more. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<p>` does.

### Text

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"lead" \| "muted" \| "small" \| "strong" \| "mono"` | `"muted"` | Lead opens a page. Muted and small step back. Strong stands out, and mono is for code and numbers. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<span>` does.

### TextLink

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `external` | `boolean` | `false` | Opens in a new tab, and says so. |
| `underline` | `"always" \| "hover"` | `"hover"` | Has its line all the time, or only under the pointer. |
| `externalLabel` | `string` | `"opens in a new tab"` | What a screen reader adds to one that opens a new tab. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<a>` does.

### Blockquote

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The words. |
| `cite` | `ReactNode` |  | Who said it, or where it stands. |
| `source` | `string` |  | The address it was taken from. |
| `size` | `"medium" \| "large"` | `"medium"` |  |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<figure>` does.

### Figure

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `caption` | `ReactNode` |  | A line under the picture. |
| `ratio` | `string` |  | Its shape, such as `16 / 9`. What does not fit is cut off. |
| `outlined` | `boolean` | `true` | A thin line around it, for a picture as light or dark as the page. |
| `children` | `ReactNode` |  | Something other than a picture address, such as an element of your framework. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<img>` does.

### List

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly ReactNode[]` | `[]` | What is in it, one by one. |
| `variant` | `"dots" \| "numbers" \| "checks"` | `"dots"` | Dots, numbers in order, or a check before each. |
| `size` | `"medium" \| "large"` | `"medium"` |  |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<ul>` does.

### DescriptionList

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly DescriptionItem[]` | `[]` | What each thing is called, and what it is. In a grid, a row can also lead somewhere, or be copied. |
| `variant` | `"rows" \| "stacked" \| "grid"` | `"rows"` | Beside each other with a line between the rows, one under the other, or a close grid for keys and values. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<dl>` does.

### Hr

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `ReactNode` |  | A word in the middle of the line, such as "or". |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<div>` does.

[Back to the docs](README.md)
