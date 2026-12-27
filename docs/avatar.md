# Avatar

A person's photo or initials, alone or stacked in a group.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/avatar-dark.png"><img src="../.github/media/avatar-light.png" alt="Avatar" width="560"></picture>

- A picture, initials or a sign, in any size
- A picture that clears up as it comes in, and letters if it never does
- Groups that move apart under the pointer and count the rest
- Four states with a shape of their own

## When to use it

- **Use it when:** You say who: who wrote it, who is here, which agent is at work.
- **Use something else when:** It is the logo of a company or a picture of a thing. Use a plain image.

## Usage

```tsx
import { Avatar } from "kazi-ui";

export function Example() {
  return (
    <Avatar name="Noor Haddad" src="/noor.jpg" status="online" />
  );
}
```

## Examples

### Without a picture

The first letters of the first and the last word, or a sign of your own.

```tsx
<Avatar name="Ines Moreau" />
<Avatar name="Research agent" icon={<SearchIcon />} />
```

### A group

The last place shows how many more there are. Give total when you only load a few.

```tsx
<AvatarGroup label="On this board" total={24}>
  {people.map((person) => (
    <Avatar key={person.id} name={person.name} src={person.photo} />
  ))}
</AvatarGroup>
```

### Is there

It is read out after the name. Say it in your own words with statusLabel.

```tsx
<Avatar name="Noor Haddad" src="/noor.jpg" status="online" />
<Avatar
  name="Theo Lind"
  src="/theo.jpg"
  status="busy"
  statusLabel="in a meeting"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Who it is. Without a picture it shows the initials, and screen readers say it. |
| `src` | `string` |  | The address of the picture. |
| `icon` | `ReactNode` |  | Shown in place of the initials, such as a sign for a team or an agent. |
| `size` | `number` | `40` | How wide and tall it is, in pixels. |
| `status` | `"online" \| "away" \| "busy" \| "offline"` |  | A dot at the edge: a full one, a half one, one with a line, or a ring, so it does not depend on color. |
| `statusLabel` | `string` |  | What the dot means, for screen readers and in your language. Left out, it is the status. |
| `active` | `boolean` | `false` | A slow ring of its own color around it, for someone who is talking or an agent at work. |
| `loadMotion` | `"clear" \| "fade" \| "none"` | `"clear"` | How the picture comes in once it has loaded: it clears up, fades, or is there at once. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<span>` does.

### AvatarGroup

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The avatars. |
| `max` | `number` | `4` | How many show. The rest become a number. |
| `total` | `number` |  | How many there are in all, when you only have some of them at hand. |
| `size` | `number` | `40` | How wide they are, in pixels. Give the avatars the same. |
| `label` | `string` |  | What they have in common, for screen readers. |
| `spread` | `boolean` | `true` | They move apart under the pointer, so each can be seen. |

It also takes these, as above: `accent`, `theme`, `motion`, `corners`.

Also takes everything a `<span>` does.

[Back to the docs](README.md)
