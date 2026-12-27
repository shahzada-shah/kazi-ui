# Footer

Links and small print at the bottom of a site.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/footer-dark.png"><img src="../.github/media/footer-light.png" alt="Footer" width="560"></picture>

- Links in groups, each under a name
- A logo and a line about you
- Who owns it, and the small links
- Moves under each other on a phone

## When to use it

- **Use it when:** A site has pages that people look for at the end: help, terms, jobs.
- **Use something else when:** It is an app people stay in all day. They never get to the end.

## Usage

```tsx
import { Footer } from "kazi-ui";

export function Example() {
  return (
    <Footer
      logo="Harbor"
      description="Ferries for a small bay."
      groups={[
        {
          label: "Travel",
          items: [
            { label: "Times", href: "#times" },
            { label: "Tickets", href: "#tickets" },
          ],
        },
        {
          label: "Help",
          items: [
            { label: "Questions", href: "#questions" },
            { label: "Lost things", href: "#lost" },
          ],
        },
      ]}
      copyright="© 2026 Harbor"
      links={[
        { label: "Privacy", href: "#privacy" },
        { label: "Terms", href: "#terms" },
      ]}
    />
  );
}
```

## Examples

### One line

Often it is all you need.

```tsx
<Footer
  copyright="© 2026 Harbor"
  links={[
    { label: "Privacy", href: "#privacy" },
    { label: "Terms", href: "#terms" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `logo` | `ReactNode` |  | Whose page it is. |
| `description` | `ReactNode` |  | A line or two under the logo. |
| `groups` | `readonly FooterGroup[]` | `[]` | Links, each group under a name. |
| `copyright` | `ReactNode` |  | Who owns it, at the very end. |
| `links` | `readonly NavItem[]` | `[]` | Links across from it, such as Privacy. |
| `variant` | `"line" \| "surface"` | `"line"` | A line above it, or a quiet surface. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<footer>` does.

[Back to the docs](README.md)
