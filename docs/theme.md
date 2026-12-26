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

## One component at a time

Every component has the same few options for its look.

```jsx
<Calendar theme="dark" corners="rounded" />
<Dropdown items={items} className="w-72" />
```

`theme` is light or dark, `corners` is pill, rounded or square, and `motion` is none, press, lift, bounce or shine. Your own classes win over all of them.

[Back to the docs](README.md)
