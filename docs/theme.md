# Theme

Every color in Kazi UI is a CSS variable named for the job it does. Set one after the imports, and every component follows.

```css
@import "tailwindcss";
@import "kazi-ui/theme.css";
@import "kazi-ui/tailwind.css";

:root {
  --foreground: #101014;
}

[data-theme="dark"] {
  --background: #0a0a0a;
}
```

## Light and dark

It starts light. `data-theme="dark"` turns the page dark, or only the part you put it on.

```html
<html data-theme="dark">
```

## Colors

| Variable | What it is for |
| --- | --- |
| `--background` | The page |
| `--surface` | Cards and lists on top of it |
| `--raised`, `--raised-hover` | Quiet buttons, and what is highlighted |
| `--tile` | The ground behind a preview or a group |
| `--line`, `--line-strong` | Thin borders |
| `--foreground` | Text |
| `--muted`, `--subtle` | Text that matters less |
| `--primary-from`, `--primary-to`, `--primary-foreground` | The main button, and what is picked |
| `--success`, `--warning`, `--danger` | States, each with a `-surface` to go behind it |

With Tailwind they are classes too, such as `bg-surface`, `text-muted` and `border-line`. Leave `kazi-ui/theme.css` out, and the components take the colors of your own theme.

## Named looks

A look changes the colors, corners and surfaces of every component at once. Import it after the other styles, and name one.

```css
@import "kazi-ui/looks.css";
```

```html
<html data-look="hearth">
```

| Look | What it is like |
| --- | --- |
| `sheer` | Clear glass over a soft ground |
| `girder` | Hard edges and strong lines |
| `hearth` | Soft corners and warm colors |

Each has light and dark. Leave the name out and nothing changes. To dress only a part of the page, use `look`:

```jsx
import { look } from "kazi-ui";

<section {...look({ name: "sheer" })}>…</section>
```

## One component at a time

Every component has the same few options for its look.

```jsx
<Calendar theme="dark" corners="rounded" />
<Dropdown items={items} className="w-72" />
```

`theme` is light or dark, `corners` is pill, rounded or square, and `motion` is none, press, lift, bounce or shine. Your own classes win over all of them.

[Back to the docs](README.md)
