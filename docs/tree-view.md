# Tree View

Nested folders and files that open and close.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tree-view-dark.png"><img src="../.github/media/tree-view-light.png" alt="Tree View" width="560"></picture>

- As deep as it needs to be
- The arrow keys open, close and go through it
- Letters go to the row that starts with them
- One row can be picked
- Icons, counts, and thin lines for what belongs together

## When to use it

- **Use it when:** People look for one thing among folders, parts or places.
- **Use something else when:** It is the menu of your app. Use Sidebar.

## Usage

```tsx
import { TreeView } from "kazi-ui";
import { FileIcon, FolderIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <TreeView
      label="Harbor files"
      defaultExpanded={["Lines", "Coast"]}
      defaultValue="Night boats"
      items={[
        {
          label: "Lines",
          icon: <FolderIcon />,
          items: [
            { label: "Bay", icon: <FileIcon />, detail: "12" },
            {
              label: "Coast",
              icon: <FolderIcon />,
              items: [
                { label: "Night boats", icon: <FileIcon /> },
                { label: "Summer", icon: <FileIcon /> },
              ],
            },
          ],
        },
        {
          label: "Piers",
          icon: <FolderIcon />,
          items: [{ label: "North pier", icon: <FileIcon /> }],
        },
        { label: "Read me first", icon: <FileIcon /> },
      ]}
    />
  );
}
```

## Examples

### Only words

Small, and without the lines.

```tsx
<TreeView
  size="small"
  lines={false}
  label="Stops"
  defaultExpanded={["Old town"]}
  items={[
    {
      label: "Old town",
      items: [{ label: "Market quay" }, { label: "Gardens" }],
    },
    { label: "Island", items: [{ label: "Lighthouse" }] },
  ]}
  className="max-w-60"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `readonly TreeItem[]` | `[]` | What is in it, each with what is inside of it. |
| `value` | `string \| null` |  | The one that is picked, by its id, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | The one that is picked at the start. |
| `onValueChange` | `(id: string) => void` |  | Called with the id of the one that was picked. |
| `expanded` | `readonly string[]` |  | The ones that are open, by their ids, when you keep them yourself. |
| `defaultExpanded` | `readonly string[]` | `[]` | The folders that are open at the start. |
| `onExpandedChange` | `(ids: readonly string[]) => void` |  | Called with every folder that is open. |
| `label` | `string` | `"Tree"` | What it holds, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large it is. |
| `lines` | `boolean` | `true` | Thin lines that show what belongs together. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<ul>` does.

## Keyboard

- `Up, Down`: Goes to the next row
- `Right, Left`: Opens and closes, or goes in and out
- `Enter, Space`: Picks a row
- `Letters`: Goes to the row that starts with them

[Back to the docs](README.md)
