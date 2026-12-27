# People Directory

A searchable list of coworkers and teams.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/people-directory-dark.png"><img src="../.github/media/people-directory-light.png" alt="People Directory" width="560"></picture>

- A list for a quick look, or a table
- Finds people by any part of what is known of them
- One team at a time

## When to use it

- **Use it when:** There are more people than anyone knows by name.
- **Use something else when:** You choose who can see something. Use Share Access.

## Usage

```tsx
import { PeopleDirectory } from "kazi-ui";

export function Example() {
  return (
    <PeopleDirectory
      people={[
        {
          id: "1",
          name: "Ines Duarte",
          role: "Harbor lead",
          team: "Harbor",
          email: "ines@example.com",
        },
        {
          id: "2",
          name: "Sam Okafor",
          role: "Timetables",
          team: "Harbor",
          email: "sam@example.com",
        },
        {
          id: "3",
          name: "Mara Lind",
          role: "Tickets",
          team: "Sales",
          email: "mara@example.com",
        },
        {
          id: "4",
          name: "Jonas Weber",
          role: "Engines",
          team: "Workshop",
          email: "jonas@example.com",
        },
      ]}
    />
  );
}
```

## Examples

### As a table

To compare many at once.

```tsx
<PeopleDirectory
  defaultView="table"
  title="Workshop"
  people={[
    {
      id: "1",
      name: "Jonas Weber",
      role: "Engines",
      team: "Workshop",
      email: "jonas@example.com",
    },
    {
      id: "2",
      name: "Aiko Mori",
      role: "Hulls",
      team: "Workshop",
      email: "aiko@example.com",
    },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"People"` | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `people` | `readonly Person[]` | `[]` | Everyone there is. |
| `defaultView` | `"list" \| "table"` | `"list"` | How they show at the start: as a list, or as a table. |
| `hideViews` | `boolean` | `false` | Leaves out the buttons to change how they show. |
| `maxHeight` | `string` | `"26rem"` | The most it is high, such as `24rem`. It scrolls after that. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
