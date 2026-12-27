# Direction

Lays out everything inside it from right to left.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/direction-dark.png"><img src="../.github/media/direction-light.png" alt="Direction" width="560"></picture>

- Where things start, which way arrows point, and what the arrow keys do
- The language too, for screen readers
- Around a page, or around one part of it

## When to use it

- **Use it when:** People read Arabic, Hebrew, Persian or Urdu.
- **Use something else when:** All of your page does. Then set `dir` on the page itself.

## Usage

```tsx
import { Direction, Input } from "kazi-ui";
import { UserIcon } from "kazi-ui/icons";

export function Example() {
  return (
    <Direction dir="rtl" lang="ar">
      <Input label="الاسم" placeholder="اكتب اسمك" icon={<UserIcon />} />
    </Direction>
  );
}
```

## Examples

### Side by side

The same parts, once from each side.

```tsx
<Direction>
  <Breadcrumb
    items={[{ label: "Trips", href: "#" }, { label: "Bay line" }]}
  />
</Direction>
<Direction dir="rtl" lang="he">
  <Breadcrumb
    items={[{ label: "נסיעות", href: "#" }, { label: "קו המפרץ" }]}
  />
</Direction>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `dir` | `"ltr" \| "rtl"` | `"ltr"` | Which way people read: from the left, or from the right. |
| `lang` | `string` |  | The language, such as `ar` or `he`, for screen readers and for the right letters. |
| `children` | `ReactNode` |  | Everything that follows it. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
