# Password Strength

A meter that says how good a new password is and what it lacks.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/password-strength-dark.png"><img src="../.github/media/password-strength-light.png" alt="Password Strength" width="560"></picture>

- Follows a field by its id, or takes the password from you
- Says each step in a word, never by color alone
- Lists what is still needed
- Rules and words of your own
- Read out quietly while someone types

## When to use it

- **Use it when:** Someone makes a new password.
- **Use something else when:** They sign in with one they have. Nothing about it can change there.

## Usage

```tsx
import { Input, PasswordStrength } from "kazi-ui";

export function Example() {
  return (
    <div className="grid w-full gap-3">
      <Input
        id="new-password"
        type="password"
        label="New password"
        defaultValue="harbor 42"
        autoComplete="new-password"
      />
      <PasswordStrength of="new-password" />
    </div>
  );
}
```

## Examples

### Only the steps

When the rules are written elsewhere.

```tsx
<PasswordStrength compact value="Lights 4 the pier" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The password, when you have it. |
| `of` | `string` |  | The `id` of the field it is typed in, to follow it there. |
| `rules` | `readonly PasswordRule[]` | `RULES` | What it needs. Each one is a step. |
| `words` | `readonly string[]` | `WORDS` | The words for each step, from none to all. |
| `compact` | `boolean` | `false` | Hides the list of what it needs. |
| `label` | `string` | `"Strength of the password"` | What it shows, for screen readers. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
