# Back to Top

A button that scrolls back to the start of a long page.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/back-to-top-dark.png"><img src="../.github/media/back-to-top-light.png" alt="Back to Top" width="560"></picture>

- Comes after a distance you choose
- Works for the page, or for a box that scrolls
- Takes the keyboard to the start as well
- In the corner, or where you put it
- Goes up at once when someone wants less motion

## When to use it

- **Use it when:** A page is several screens long, and its menu is at the top.
- **Use something else when:** The page has a bar that stays in place. That is the way back already.

## Usage

```tsx
import { BackToTop } from "kazi-ui";

export function Example() {
  return (
    <BackToTop placement="inline" after={-1} />
  );
}
```

## Examples

### With words

When there is room for them.

```tsx
<BackToTop placement="inline" after={-1} variant="soft">
  Back to top
</BackToTop>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `after` | `number` | `480` | How far someone has to have scrolled before it comes, in pixels. |
| `target` | `RefObject<HTMLElement \| null>` |  | What scrolls, when it is not the page. |
| `label` | `string` | `"Back to top"` | What it is called without words on it. |
| `placement` | `"corner" \| "inline"` | `"corner"` | Stays in the corner of the screen, or where you put it. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"outline"` | How much it stands out. Use one solid button in a view. In a group, the group decides. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a dropdown of that size. |
| `disabled` | `boolean \| string` |  | Dims it and takes no input. Give the reason as text, and it is shown to anyone who tries. |
| `icon` | `ReactNode` |  | Shown before the text. Without any text it is a round button: give it an `aria-label`. |
| `iconEnd` | `ReactNode` |  | Shown after the text, such as an arrow. |
| `detail` | `ReactNode` |  | A few quiet letters at the end, such as a count or a shortcut. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

[Back to the docs](README.md)
