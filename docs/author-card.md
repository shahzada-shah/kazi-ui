# Author Card

Who wrote it, in a few lines, for the end of an article.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/author-card-dark.png"><img src="../.github/media/author-card-light.png" alt="Author Card" width="560"></picture>

- A picture, or initials
- Links as words or as icons
- Room for a button to follow
- In a panel, or under a line

## When to use it

- **Use it when:** People may want more from the same person.
- **Use something else when:** It is a profile in an app. Use a Profile Card.

## Usage

```tsx
import { AuthorCard, Button } from "kazi-ui";

export function Example() {
  return (
    <AuthorCard
      name="Noor Haddad"
      href="#noor"
      role="Writes about boats"
      bio="Noor grew up two streets from the harbor and still takes the first boat."
      links={[
        { label: "Website", href: "#website" },
        { label: "Email", href: "#email" },
      ]}
      action={
        <Button size="small" variant="soft">
          Follow
        </Button>
      }
    />
  );
}
```

## Examples

### Under a line

For the foot of an article.

```tsx
<AuthorCard
  variant="plain"
  name="Theo Lind"
  bio="Theo takes the pictures, mostly before breakfast."
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Who it is. |
| `href` | `string` |  | A page with all they wrote. |
| `src` | `string` |  | The address of a picture. |
| `role` | `string` |  | What they do. |
| `bio` | `ReactNode` |  | A few lines about them. |
| `links` | `readonly AuthorLink[]` | `[]` | Where else they are. |
| `action` | `ReactNode` |  | Something at the end, such as a button to follow them. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or a line over it for the foot of an article. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
