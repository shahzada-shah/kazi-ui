# Link Preview

A card with the title, text and image of a linked page.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/link-preview-dark.png"><img src="../.github/media/link-preview-light.png" alt="Link Preview" width="560"></picture>

- Title, site, a few words and a picture
- A picture that does not load leaves no hole
- Holds its place while your app asks for it
- The picture beside the words, or over them
- It asks no other site for anything

## When to use it

- **Use it when:** People share a link, and others want to know what it is.
- **Use something else when:** The link is part of your own menu.

## Usage

```tsx
import { LinkPreview } from "kazi-ui";

export function Example() {
  return (
    <LinkPreview
      href="https://example.com/lighthouse"
      title="The lighthouse opens again in May"
      description="Three hundred steps, one view. Tickets are sold at the north pier."
      image="/photos/pier.jpg"
    />
  );
}
```

## Examples

### The picture over the words

For a narrow place.

```tsx
<LinkPreview
  layout="stacked"
  href="https://example.com/ferry"
  title="A night on the ferry"
  image="/photos/ferry.jpg"
  className="max-w-xs"
/>
```

### Only an address

Nothing else is known.

```tsx
<LinkPreview href="https://example.com/hours" />
```

### While your app asks

It holds the place.

```tsx
<LinkPreview loading href="https://example.com/hours" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` |  | The address. |
| `title` | `string` |  | What the page is called. Left out, it is the address. |
| `domain` | `string` |  | Where it is. Left out, it is read from the address. |
| `description` | `string` |  |  |
| `image` | `string` |  | A picture of the page. |
| `imageAlt` | `string` | `""` | What the picture shows. Leave it out when the title says the same. |
| `icon` | `string` |  | The small sign of the site. |
| `loading` | `boolean` | `false` | Your app is still asking for it. |
| `layout` | `"row" \| "stacked"` | `"row"` | The picture beside the words, or over them. |
| `newTab` | `boolean` | `true` | Opens in a new tab. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<a>` does.

[Back to the docs](README.md)
