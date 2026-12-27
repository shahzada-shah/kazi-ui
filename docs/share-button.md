# Share Button

Shares a link by copying it or by email.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/share-button-dark.png"><img src="../.github/media/share-button-light.png" alt="Share Button" width="560"></picture>

- Copies the link, or starts a mail
- Ways of your own, as buttons or links
- The focus goes back to the button when it closes
- Screen readers hear that the link was copied
- Every look and size a Button has

## When to use it

- **Use it when:** People want to send a page to someone.
- **Use something else when:** You choose who may open it. Use Share Access.

## Usage

```tsx
import { ShareButton } from "kazi-ui";

export function Example() {
  return (
    <ShareButton
      url="https://harbor.example/timetable"
      title="Summer timetable"
    />
  );
}
```

## Examples

### Ways of your own

They come after the link and the mail.

```tsx
<ShareButton
  url="https://harbor.example/timetable"
  title="Summer timetable"
  variant="soft"
  choices={[
    {
      id: "print",
      label: "Print it",
      icon: <FileIcon />,
      onSelect: () => {},
    },
  ]}
/>
```

### Only the sign

For a bar with little room.

```tsx
<ShareButton
  label=""
  variant="quiet"
  url="https://harbor.example"
  aria-label="Share the timetable"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"outline"` | How much it stands out. Use one solid button in a view. In a group, the group decides. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a dropdown of that size. |
| `disabled` | `boolean \| string` |  | Dims it and takes no input. Give the reason as text, and it is shown to anyone who tries. |
| `danger` | `boolean` |  | For something that removes or stops. |
| `busy` | `boolean \| string` |  | Shows that it is working, at the same size. Give it text to say with what. |
| `url` | `string` |  | The address that is shared. Left out, it is the one of this page. |
| `title` | `string` |  | What it is called. A mail gets it as its subject. |
| `label` | `string` | `"Share"` | What the button says. An empty text leaves only the sign. |
| `choices` | `readonly ShareChoice[]` | `[]` | More ways, after the link and the mail. |
| `hideMail` | `boolean` | `false` | Leaves out the mail. |
| `onShare` | `(id: string) => void` |  | Runs with the way someone took: `copy`, `mail`, or the id of yours. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space ↓`: Open it
- `↑  ↓`: Go through the ways
- `Enter`: Take one
- `Escape`: Close it

[Back to the docs](README.md)
