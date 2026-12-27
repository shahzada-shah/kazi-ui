# Dropdown

A menu for picking one option, several, or an action.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/dropdown-dark.png"><img src="../.github/media/dropdown-light.png" alt="Dropdown" width="560"></picture>

- Pick one, pick several, or a menu of actions
- Search, groups, icons, second lines and settings that switch on and off
- A field, a button, quiet text, an icon, or only the list
- Lists from a server, adding what is missing, and asking before it deletes

## When to use it

- **Use it when:** There is a list to pick from and no room to show all of it: a field in a form, a filter in a toolbar, a setting beside a message. Or there are things to do with something, such as a file, that would crowd it as buttons.
- **Use something else when:** There are two or three short options. Show them side by side, so nobody has to open anything. For links to the pages of a site, show the links. For a yes or no, use a switch.

## Usage

```tsx
"use client";

import { useState } from "react";
import { Dropdown } from "kazi-ui";

export function Example() {
  const [status, setStatus] = useState<string | null>(null);

  return (
    <Dropdown
      label="Status"
      placeholder="Any"
      items={["Queued", "Running", "Done"]}
      value={status}
      onValueChange={setStatus}
    />
  );
}
```

## Examples

### Plain words

For a short list, words are enough. Turn one into an item when it needs a value, an icon or a second line.

```tsx
<Dropdown
  label="Priority"
  items={["Low", "Medium", "High"]}
  defaultValue="Medium"
/>
```

### More than one

The list stays open while people pick. Set a most, and the rest steps back once it is reached.

```tsx
<Dropdown
  mode="multiple"
  label="Topics"
  placeholder="Any topic"
  items={topics}
  defaultValue={["bug", "docs"]}
  name="topics"
/>
<Dropdown
  mode="multiple"
  variant="button"
  label="Reviewers"
  placeholder="None"
  items={people}
  max={2}
/>
```

### How a check comes in

It draws itself unless you say pop, fill or none. The speed is slow, normal or fast, or a number of milliseconds. It holds still for people who prefer less motion.

```tsx
<Dropdown mode="multiple" items={topics} checkMotion="pop" />
<Dropdown
  mode="multiple"
  items={topics}
  checkMotion="fill"
  checkSpeed={450}
/>
```

### From a server

Give it a function in place of a list. It is asked again as people type, and told when an answer is no longer needed. Name what is picked with known, so the field can show it before the list arrives.

```tsx
<Dropdown
  label="Assign to"
  items={async (typed, signal) => {
    const answer = await fetch(`/api/people?q=${encodeURIComponent(typed)}`, {
      signal,
    });
    return answer.json();
  }}
  known={[{ value: "maya", label: "Maya Cohen" }]}
  defaultValue="maya"
  clearable
/>
```

### Add what is missing

When nothing has that name yet, the last row offers to add it.

```tsx
<Dropdown
  label="Project"
  items={projects}
  onCreate={(name) => {
    setProjects([...projects, name]);
    return name;
  }}
/>
```

### Things to do

An action with a question asks it in place, before it acts. Details such as ⌘D are only shown: your app listens for the keys.

```tsx
<Dropdown
  mode="actions"
  variant="button"
  label="File"
  items={[
    { label: "Rename", icon: <EditIcon />, onSelect: rename },
    {
      label: "Duplicate",
      icon: <CopyIcon />,
      detail: "⌘D",
      onSelect: duplicate,
    },
    { label: "Archive", icon: <ArchiveIcon />, onSelect: archive },
    {
      items: [
        {
          label: "Delete",
          icon: <TrashIcon />,
          danger: true,
          confirm: "Delete for good?",
          onSelect: remove,
        },
      ],
    },
  ]}
/>
```

### Settings in a menu

An item with checked is a setting, and the menu stays open when it is pressed. In a single group, one is on at a time.

```tsx
<Dropdown
  mode="actions"
  variant="button"
  label="View"
  items={[
    {
      heading: "Order",
      single: true,
      items: orders.map((label) => ({
        label,
        checked: order === label,
        onSelect: () => setOrder(label),
      })),
    },
    {
      heading: "Show",
      items: [
        {
          label: "Previews",
          checked: previews,
          onSelect: () => setPreviews(!previews),
        },
      ],
    },
  ]}
/>
```

### Behind an icon

Three dots, or an icon or photo of your own. Give it a label: it is the only name a screen reader has for it.

```tsx
<Dropdown mode="actions" variant="icon" items={additions} />
<Dropdown
  mode="actions"
  variant="icon"
  label="Your account"
  icon={<img src={photo} alt="" />}
  items={["Settings", "Log out"]}
/>
```

### Only the list

Always open, for a side panel or a dialog of your own.

```tsx
<Dropdown
  variant="plain"
  label="Effort"
  items={efforts}
  defaultValue="balanced"
/>
```

### Your own style

Your classes win over the built-in ones. Set --row to change how tall a row is.

```tsx
<Dropdown variant="plain" items={statuses} className="w-52 rounded-lg" />
<Dropdown
  variant="quiet"
  items={statuses}
  className="text-base [--row:2.5rem]"
/>
```

### Built-in looks

Or set the options every Kazi UI component has.

```tsx
<Dropdown variant="plain" size="small" items={statuses} />
<Dropdown
  variant="plain"
  size="small"
  theme="dark"
  corners="square"
  items={statuses}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `"field" \| "button" \| "quiet" \| "icon" \| "plain"` | `"field"` | What opens it: a form field, a button for a toolbar, quiet text or an icon. Plain is the list by itself, always open. |
| `labels` | `Partial<DropdownLabels>` |  | Its own words, for another language. |
| `items` | `readonly (string \| DropdownItem \| DropdownGroup)[] \| DropdownSource` |  | What is in it: plain words, items, or groups of them. A function fetches them, and is asked again as someone types. |
| `mode` | `"single" \| "multiple" \| "actions"` |  | Pick one, pick several, or do something. Left out, it is pick one. |
| `value` | `DropdownValue<Mode>` |  | What is picked, by value. A list in multiple mode. |
| `defaultValue` | `DropdownValue<Mode>` |  | What is picked at the start, when you do not keep the value yourself. |
| `onValueChange` | `(value: DropdownValue<Mode>) => void` |  | Runs on every change. |
| `onAction` | `(value: string) => void` |  | Runs with the value of an action that was picked. |
| `onOpenChange` | `(open: boolean) => void` |  | Runs when it opens and closes. |
| `label` | `string` |  | Its name: above a field, on a button, and for screen readers everywhere else. |
| `placeholder` | `string` |  | Shown while nothing is picked. |
| `hint` | `string` |  | A line of help under a field. |
| `error` | `string` |  | What is wrong, in place of the hint. |
| `icon` | `ReactNode` |  | Shown on what opens it: any icon, or a photo in the icon variant. |
| `search` | `boolean` |  | A search box on top. Left out, it comes by itself with more than ten options. |
| `onCreate` | `(typed: string) => string \| void` |  | Lets people add what they typed as a new option. Add it to your items and return its value, and it is picked. |
| `clearable` | `boolean` | `false` | Adds a button that empties a field. |
| `checkMotion` | `"draw" \| "pop" \| "fill" \| "none"` | `"draw"` | How a check comes in: it draws itself, pops, or fills from the middle. |
| `checkSpeed` | `"slow" \| "normal" \| "fast" \| number` | `"normal"` | How fast it does, by name or in milliseconds up to 800. |
| `max` | `number` |  | The most that can be picked in multiple mode. |
| `header` | `ReactNode` |  | Shown on top of the list, such as whose account it is. |
| `known` | `DropdownItem[]` |  | Items to know by name before a fetched list has arrived. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of what opens it the list lines up with. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `name` | `string` |  | The name of the value in a form. In multiple mode it is sent once for each. |
| `disabled` | `boolean` | `false` | Dims it and takes no input. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `↓ ↑`: Open the list, or move through it
- `Enter Space`: Pick what is highlighted
- `A Z`: Go to what starts with those letters
- `Home End`: Go to the first or the last
- `Page Up Page Down`: Move eight at a time
- `Backspace`: Empty a field that can be cleared
- `Esc`: Close
- `Tab`: Close and move on

[Back to the docs](README.md)
