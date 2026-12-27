# Button

The standard button, with a busy state and a reason when it is off.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/button-dark.png"><img src="../.github/media/button-light.png" alt="Button" width="560"></picture>

- Four weights, three sizes, and one for deleting
- Icons, counts, icon only, and links that look like a button
- Working, at the same size, with a spinner or your own words
- Off, with the reason shown to anyone who tries

## When to use it

- **Use it when:** Something happens when it is pressed: a message is sent, a file is saved, an agent goes on. Use one solid button in a view, for what most people came to do.
- **Use something else when:** It stays on or off, such as Follow. Use Toggle Button. For a choice out of many, use Dropdown.

## Usage

```tsx
"use client";

import { Button } from "kazi-ui";
import { CheckIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Button icon={<CheckIcon />} onClick={() => console.log("Approved")}>
      Approve
    </Button>
  );
}
```

## Examples

### While it works

It keeps its size and takes no second press. With an icon, the icon spins and the words stay. Give it text to say what it is doing.

```tsx
<Button busy>Save</Button>
<Button busy icon={<UploadIcon />}>
  Upload
</Button>
<Button busy="Saving" variant="soft">
  Save changes
</Button>
```

### Off, and why

Give the reason in place of true. People can still reach the button, and it tells them what is missing, by pointer, keyboard and screen reader.

```tsx
<Button disabled="Pick a file first">Upload</Button>
```

### A link

With an address it is a real link, so it opens in a new tab the way people expect.

```tsx
<Button variant="outline" href="/guide" iconEnd={<ArrowRightIcon />}>
  Read the guide
</Button>
```

### Your own style

Your classes win over the built-in ones. Or set the options every Kazi UI component has.

```tsx
<Button className="rounded-lg px-6">Yours</Button>
<Button theme="dark" corners="rounded" motion="bounce">
  Built in
</Button>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `ReactNode` |  | Shown before the text. Without any text it is a round button: give it an `aria-label`. |
| `iconEnd` | `ReactNode` |  | Shown after the text, such as an arrow. |
| `detail` | `ReactNode` |  | A few quiet letters at the end, such as a count or a shortcut. |
| `danger` | `boolean` | `false` | For something that removes or stops. |
| `busy` | `boolean \| string` | `false` | Shows that it is working, at the same size. Give it text to say with what. |
| `href` | `string` |  | Makes it a link that looks like a button. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"solid"` | How much it stands out. Use one solid button in a view. In a group, the group decides. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. Each is as tall as a dropdown of that size. |
| `disabled` | `boolean \| string` | `false` | Dims it and takes no input. Give the reason as text, and it is shown to anyone who tries. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space`: Press it
- `Tab`: Go to the next one

[Back to the docs](README.md)
