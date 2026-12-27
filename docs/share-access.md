# Share Access

A share dialog with people, roles and a link.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/share-access-dark.png"><img src="../.github/media/share-access-light.png" alt="Share Access" width="560"></picture>

- Invite by email, with a role
- Change a role or take someone out from one small menu
- A link that is off until someone turns it on, with a role and a button to copy it
- The owner stays the owner
- Fits in a Dialog, without its own frame

## When to use it

- **Use it when:** People share something of theirs with others.
- **Use something else when:** You set what each role may do. That is a table, not a list of people.

## Usage

```tsx
"use client";

import { ShareAccess } from "kazi-ui";

export function Example() {
  return (
    <ShareAccess
      title="Share the summer plan"
      defaultPeople={[
        {
          id: "1",
          name: "Noor Haddad",
          email: "noor@example.com",
          role: "edit",
          owner: true,
        },
        { id: "2", name: "Sam Okafor", email: "sam@example.com", role: "edit" },
        { id: "3", name: "Ines Duarte", email: "ines@example.com", role: "view" },
      ]}
      link="https://example.com/plans/summer"
      onInvite={(email, role) => console.log(email, role)}
    />
  );
}
```

## Examples

### In a dialog

Without its own frame.

```tsx
<Dialog title="Summer plan" trigger={<Button variant="soft">Share</Button>}>
  <ShareAccess
    variant="plain"
    title="People"
    defaultPeople={[
      { id: "1", name: "Noor Haddad", role: "edit", owner: true },
    ]}
    link="https://example.com/plans/summer"
    defaultLinkRole="view"
  />
</Dialog>
```

### Only to see

For someone who cannot change it.

```tsx
<ShareAccess
  readOnly
  title="Who can see this"
  className="max-w-md"
  defaultPeople={[
    { id: "1", name: "Noor Haddad", role: "edit", owner: true },
    { id: "2", name: "Sam Okafor", role: "comment" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Share"` | What is shared. |
| `people` | `readonly AccessPerson[]` |  | Who can come in, when you keep that yourself. |
| `defaultPeople` | `readonly AccessPerson[]` | `[]` |  |
| `onPeopleChange` | `(people: readonly AccessPerson[]) => void` |  |  |
| `roles` | `readonly AccessRole[]` | `ROLES` | What people may do. |
| `onInvite` | `(email: string, role: string) => void \| Promise<unknown>` |  | Runs with an address and a role. With a promise it waits, and says so when that fails. |
| `link` | `string` |  | The address of what is shared. With one, there is a switch for the link and a button to copy it. |
| `linkRole` | `string \| null` |  | The role the link gives, or null while it is off, when you keep that yourself. |
| `defaultLinkRole` | `string \| null` | `null` |  |
| `onLinkRoleChange` | `(role: string \| null) => void` |  |  |
| `readOnly` | `boolean` | `false` | Shows who has access, and nothing to change it. |
| `variant` | `"card" \| "plain"` | `"card"` | A surface with a line around it, or nothing, such as in a Dialog. |
| `labels` | `Partial<typeof accessWords>` |  | Your own words for the buttons and messages. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Enter`: Invite
- `↓`: Open the menu of a role

[Back to the docs](README.md)
