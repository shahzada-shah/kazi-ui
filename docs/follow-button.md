# Follow Button

A follow button that becomes "Following".

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/follow-button-dark.png"><img src="../.github/media/follow-button-light.png" alt="Follow Button" width="560"></picture>

- Its words change with what it does
- Waits while your app saves it, and goes back when that failed
- Screen readers hear who it is about, and what is true now
- Words of your own, such as Subscribe
- Every look and size a Button has

## When to use it

- **Use it when:** People want to hear from a person, a topic or a list again.
- **Use something else when:** It turns a setting on or off. Use Switch.

## Usage

```tsx
"use client";

import { FollowButton } from "kazi-ui";

export function Example() {
  return (
    <FollowButton
      name="Harbor office"
      onFollowingChange={() => new Promise((done) => setTimeout(done, 900))}
    />
  );
}
```

## Examples

### Other words

For a letter or a feed.

```tsx
<FollowButton
  name="the harbor letter"
  labels={{ follow: "Subscribe", following: "Subscribed" }}
/>
```

### Three sizes

Small fits in a row of a list.

```tsx
<FollowButton size="small" name="Mira" />
<FollowButton size="small" name="Jonas" defaultFollowing />
<FollowButton size="large" name="Ada" hideIcon />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `following` | `boolean` |  | Whether they are followed, when you keep it yourself. |
| `defaultFollowing` | `boolean` | `false` | Whether they are followed at the start. |
| `onFollowingChange` | `(following: boolean) => void \| Promise<unknown>` |  | Runs on a press. With a promise it waits until that is saved, and goes back when it fails. |
| `name` | `string` |  | Who or what is followed. Screen readers hear it with the words on the button. |
| `labels` | `{ follow?: string; following?: string; failed?: string }` |  | What it says, such as `Subscribe` and `Subscribed`. |
| `hideIcon` | `boolean` | `false` | Leaves out the plus and the check. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` |  | How much it stands out. Use one solid button in a view. In a group, the group decides. |
| `size` | `"small" \| "medium" \| "large"` |  | How large it is. Each is as tall as a dropdown of that size. |
| `count` | `number` |  | A number after the text. It goes up and down by one with this person, unless you keep the state yourself. |
| `disabled` | `boolean` |  | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<button>` does.

## Keyboard

- `Enter Space`: Follow, or stop following

[Back to the docs](README.md)
