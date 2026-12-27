# Cookie Consent

A cookie banner where rejecting is as easy as accepting.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/cookie-consent-dark.png"><img src="../.github/media/cookie-consent-light.png" alt="Cookie Consent" width="560"></picture>

- Yes and no look the same, so nobody is pushed
- A switch for each category, and what is needed stays on
- A bar at the foot of the page, or a small dialog
- Your app keeps the answer, in one plain object
- Nothing is on before someone says so

## When to use it

- **Use it when:** Your site wants to keep something that it does not need to work.
- **Use something else when:** You only keep what is needed. Then there is nothing to ask.

## Usage

```tsx
"use client";

import { CookieConsent } from "kazi-ui";

export function Example() {
  return (
    <CookieConsent
      policy={{ label: "Read more", href: "#cookies" }}
      onChoice={(choice) => console.log(choice)}
    />
  );
}
```

## Examples

### A dialog

It waits for an answer.

```tsx
<CookieConsent
  variant="dialog"
  title="Before you go on"
  description="We count visits, if you let us."
/>
```

### Your own categories

Press Choose to see them.

```tsx
<CookieConsent
  inline
  open
  description="Pick what you like."
  categories={[
    { id: "needed", label: "Needed", required: true },
    { id: "maps", label: "Maps", detail: "Shows where the piers are." },
    { id: "film", label: "Film", detail: "Plays films from other sites." },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"bar" \| "dialog"` | `"bar"` | A bar at the foot of the page, or a small dialog that waits for an answer. |
| `title` | `ReactNode` | `"Cookies"` |  |
| `description` | `ReactNode` | `"We use a few to make this work. The rest is up to you."` | What you ask for, and why. |
| `policy` | `{ label: string; href: string }` |  | A link to what you do with it. |
| `categories` | `readonly ConsentCategory[]` | `NEEDED` | What people can say yes or no to. |
| `choice` | `Record<string, boolean>` |  | What they chose before. Leave it out while they have not. |
| `onChoice` | `(choice: ConsentChoice) => void` |  | Runs with the answer. Your app keeps it. |
| `open` | `boolean` |  | Whether it shows, when you keep that yourself. |
| `defaultOpen` | `boolean` | `true` | Whether it shows at the start. |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `inline` | `boolean` | `false` | Stands where it is put, not over the page. |
| `labels` | `Partial<typeof words>` |  | Your own words for the buttons. |
| `className` | `string` |  | Your own classes for the bar or the dialog. |
| `style` | `React.CSSProperties` |  | Styles of your own, on the same. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

## Keyboard

- `Tab`: Through the buttons and switches

[Back to the docs](README.md)
