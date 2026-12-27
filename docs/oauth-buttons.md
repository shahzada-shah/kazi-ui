# OAuth Buttons

"Continue with" buttons for Google, GitHub and others.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/oauth-buttons-dark.png"><img src="../.github/media/oauth-buttons-light.png" alt="OAuth Buttons" width="560"></picture>

- Google, GitHub, Apple, Microsoft, single sign-on and passkeys
- Others with a name and an icon of their own
- The one that is pressed waits, and the others rest
- A small note on the one used the last time
- Under each other, side by side, or only the marks

## When to use it

- **Use it when:** People can sign in without a new password.
- **Use something else when:** It is the only way in. One plain Button does.

## Usage

```tsx
"use client";

import { OAuthButtons } from "kazi-ui";

export function Example() {
  return (
    <OAuthButtons
      providers={["google", "github", "passkey"]}
      last="github"
      onSignIn={(provider) => console.log(provider)}
    />
  );
}
```

## Examples

### Side by side

They fall under each other when there is no room.

```tsx
<OAuthButtons
  layout="grid"
  providers={["google", "apple", "microsoft", "sso"]}
  say={(name) => (name === "single sign-on" ? "Single sign-on" : name)}
  className="max-w-md"
/>
```

### Only the marks

Screen readers still hear the whole sentence.

```tsx
<OAuthButtons
  layout="marks"
  variant="soft"
  size="large"
  providers={["google", "github", "apple", "microsoft"]}
  last="google"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `providers` | `readonly (OAuthProviderName \| OAuthProvider)[]` | `["google", "github"]` | Who people can sign in with, in order. Others come with a name and an icon of their own. |
| `onSignIn` | `(provider: string) => void \| Promise<unknown>` |  | Runs when one is pressed. With a promise, that button waits and the others rest. |
| `busy` | `string \| null` |  | The one that waits, when you keep that yourself. |
| `last` | `string` |  | The one used the last time. It gets a small note. |
| `lastLabel` | `string` | `"Last used"` | What that note says. |
| `layout` | `"stack" \| "grid" \| "marks"` | `"stack"` | Under each other, two beside each other, or only the marks. |
| `say` | `(name: string) => string` | `(name) => `Continue with ${name}`` | What a button says, with the name in it. |
| `variant` | `"solid" \| "soft" \| "outline" \| "quiet"` | `"outline"` | How much they stand out. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `disabled` | `boolean` | `false` | Dims all of them. |
| `label` | `string` | `"Ways to sign in"` | What they are, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
