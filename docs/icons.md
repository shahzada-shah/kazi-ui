# Icons

333 icons, drawn for this library on one grid. They have an entry of their own, so an app only loads the ones it uses. They need no styles, and they work in server components.

```tsx
import { BellIcon } from "kazi-ui/icons";

<BellIcon />
<BellIcon variant="solid" size={20} />
<BellIcon strokeWidth={1.75} label="Alerts" />
```

An icon takes the color of the text around it. Give it any class, style or event an svg can have.

## Options

| Option | What it does |
| --- | --- |
| `variant` | `outline` or `solid`. `duotone` still works, and leaves this package in a later version |
| `size` | In pixels, or with a unit such as `1em`. It starts at 24 |
| `weight` | `thin`, `light`, `regular` or `bold` lines. Thin suits large icons. Solid icons stay as they are |
| `strokeWidth` | How thick the lines are, as a number. It wins over `weight` |
| `absoluteStrokeWidth` | Keeps the lines as thick as at 24 pixels, however large the icon is |
| `corners` | `rounded` or `sharp` ends and corners of the lines |
| `rotate` | Turns it this many degrees to the right |
| `flip` | Mirrors it: `horizontal`, `vertical` or `both`. It is mirrored first, and turned after that |
| `mirrored` | Whether it turns around where people read from the right. Arrows and others that point do so by themselves |
| `label` | What it means, for screen readers. Without it, the icon is hidden from them |

An icon beside a word is decoration, so leave it as it is. An icon alone on a button needs a name: give the button an `aria-label`, or the icon a `label`.

## Set it once

`IconProvider` sets how the icons in it look. An icon's own options still win, and a provider inside another only changes what it says.

```tsx
import { BellIcon, IconProvider, SendIcon } from "kazi-ui/icons";

<IconProvider size={32} weight="thin" absoluteStrokeWidth>
  <BellIcon />
  <SendIcon weight="regular" />
</IconProvider>
```

It takes `size`, `weight`, `variant`, `strokeWidth`, `absoluteStrokeWidth`, `corners` and `mirrored`. It reaches icons that client components draw. An icon in a server component goes by its own options. The icons inside our components keep their look. `IconContext` holds what is set, for an icon you draw yourself.

## From right to left

Arrows, chevrons, undo, send, sidebars, lists and other icons that point turn around inside [Direction](direction.md). Players, clocks and charts stay as they are.

```tsx
import { Direction } from "kazi-ui";
import { ArrowRightIcon, BellIcon } from "kazi-ui/icons";

<Direction dir="rtl">
  <ArrowRightIcon />
  <ArrowRightIcon mirrored={false} />
  <BellIcon />
</Direction>
```

With our styles, a plain `dir="rtl"` does the same. Without them, set `--icon-mirror: -1` there yourself.

## Your own icons

`createIcon` makes an icon from your own paths, such as a logo. It takes every option above, and follows an `IconProvider`.

```tsx
import { createIcon } from "kazi-ui/icons";

export const FerryIcon = createIcon("Ferry", {
  line: "M4 14.5h16l-2 4.5h-12zM7 14.5v-5h10v5M12 9.5v-4",
  directional: true,
});

<FerryIcon weight="bold" label="Ferry" />
```

| Part | What it is |
| --- | --- |
| `line` | The lines, as the `d` of a path |
| `solid` | The filled shape, for `solid`. Give the lines, this, or both |
| `dots` | Small filled parts that go with the lines |
| `tone` | The quiet fill behind the lines, for `duotone`. It leaves this package later too |
| `grid` | How wide and tall the square is it was drawn on. It starts at 24 |
| `directional` | Whether it points somewhere, and so turns around where people read from the right |

## Animated icons

Four icons move when what they stand for changes. They have an entry of their own, so nobody loads them along with the others.

```tsx
import { AnimatedBellIcon, AnimatedCheckIcon, AnimatedMenuIcon, AnimatedRefreshIcon } from "kazi-ui/icons/animated";

<AnimatedCheckIcon on={saved} />
<AnimatedRefreshIcon busy={loading} />
<AnimatedMenuIcon open={open} />
<AnimatedBellIcon count={unread} />
```

| Icon | What it does |
| --- | --- |
| `AnimatedCheckIcon` | Draws itself when `on` turns on |
| `AnimatedRefreshIcon` | Goes round once on hover, and keeps turning while `busy` |
| `AnimatedMenuIcon` | Three lines that cross while `open` |
| `AnimatedBellIcon` | Rings on hover, and each time `count` grows |

`hover` says if a pointer or the keyboard sets one off. The button or link around the icon counts too. `still` keeps it as it is. They all hold still for people who ask their device for less movement.

## Icons by name

For names that come from your data, such as a menu that is kept in a database.

```tsx
import { DynamicIcon, iconRegistry, isIconName } from "kazi-ui/icons/dynamic";

<DynamicIcon name="Bell" />
<DynamicIcon name={item.icon} size={16} fallback={<span>?</span>} />
```

This entry loads every icon. Where you know which icon you need, import it by its name from `kazi-ui/icons`. The types know all of the names: `IconName` is one of them, `iconRegistry` has every icon by its name, and `isIconName` says if there is one.

## Words for every icon

`kazi-ui/icons/meta` has the name, category, tags and other names of every icon, and whether it points somewhere. It holds no drawings, so it is small. [IconPicker](icon-picker.md) searches in it.

```tsx
import { iconMeta } from "kazi-ui/icons/meta";

iconMeta.find(({ name }) => name === "Settings");
// { name: "Settings", category: "Interface", tags: ["preferences"],
//   aliases: ["gear", "cog"], directional: false }
```
