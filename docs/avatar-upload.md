# Avatar Upload

Pick, crop and replace a profile photo.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/avatar-upload-dark.png"><img src="../.github/media/avatar-upload-light.png" alt="Avatar Upload" width="560"></picture>

- Shows the new picture at once
- Upload, replace and remove
- Says what is wrong with a file
- Waits for your upload, and goes back when it fails

## When to use it

- **Use it when:** People set their own picture, or one for a team.
- **Use something else when:** It is any other file. Use File Input.

## Usage

```tsx
"use client";

import { AvatarUpload } from "kazi-ui";

export function Example() {
  return (
    <AvatarUpload
      label="Your picture"
      name="Noor Haddad"
      src="/photos/pier.jpg"
      onValueChange={(file) => console.log(file?.name)}
    />
  );
}
```

## Examples

### Nothing yet

The initials stand in.

```tsx
<AvatarUpload
  label="Picture"
  name="Sam Okafor"
  hint="JPG or PNG, up to 2 MB"
  maxBytes={2000000}
  accept="image/png,image/jpeg"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Whose picture it is. Without one, the initials show. |
| `src` | `string` |  | The picture there is now. |
| `onValueChange` | `(file: File \| null) => void \| Promise<unknown>` |  | Called with a new picture, or with nothing once it was removed. With a promise it waits, and says so when that fails. |
| `label` | `string` | `"Picture"` | What it is called. |
| `hint` | `ReactNode` |  | A line of help. Left out, it says how large a file can be. |
| `error` | `ReactNode` |  | What is wrong, in place of the hint. |
| `accept` | `string` | `"image/*"` | The kinds of files it takes. |
| `maxBytes` | `number` | `5_000_000` | How large a file can be, in bytes. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `labels` | `Partial<typeof words>` |  | The words on it. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Open the files

[Back to the docs](README.md)
