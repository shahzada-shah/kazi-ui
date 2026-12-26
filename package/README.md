# Kazi UI

![A calendar, a glass ball, an orb of dots and a list, from Kazi UI](https://raw.githubusercontent.com/shahzada-shah/kazi-ui/main/.github/media/banner-light.png)

React components with some life in them:

- **[Thinking Orbs](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/thinking-orbs.md)**: a field of dots that shows what an agent is doing, and flows from one shape to the next as it thinks, works, waits and finishes.
- **[Swell](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/swell.md)**: a ball of liquid glass that stands for an assistant, black in dark mode and clear in light mode, with ripples from any side.
- **[Calendar](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/calendar.md)**: a calendar and date picker for a day or a range, as a card or a field you can type in.
- **[Dropdown](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/dropdown.md)**: a list to pick one or several from, or a menu of actions, behind a field, a button or an icon, with search.
- **[Flock](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/flock.md)**: thousands of points that gather into a shape, always on dark.
- **To press**: [Button](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/button.md), [Button Group](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/button-group.md), [Close Button](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/close-button.md), [Toggle Button](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/toggle-button.md), [Toggle Button Group](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/toggle-button-group.md) and [Reaction Button](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/reaction-button.md).
- **For forms**: [Input](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/input.md), [Textarea](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/textarea.md), [Checkbox](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/checkbox.md), [Radio Group](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/radio-group.md) and [Switch](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/switch.md).
- **For structure**: [Tabs](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/tabs.md), [Accordion](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/accordion.md), [Dialog](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/dialog.md) and [Tooltip](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/tooltip.md).
- **For feedback**: [Avatar](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/avatar.md), [Badge](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/badge.md), [Progress](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/progress.md) and [Toast](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/toast.md).

## Install

```bash
npm install kazi-ui
```

Then bring in the styles once, where your app starts.

**With Tailwind CSS 4**, in your CSS file. Tailwind makes only the classes you use, and yours win.

```css
@import "tailwindcss";
@import "kazi-ui/theme.css";
@import "kazi-ui/tailwind.css";
```

`theme.css` is the foundation: colors, type and motion, as classes such as `bg-surface` and `text-muted` that you can use too. Leave it out and the components take the colors of your own theme.

**Without Tailwind**, in your main file. The styles apply inside Kazi UI components only.

```js
import "kazi-ui/variables.css";
import "kazi-ui/styles.css";
```

It starts light. Put `data-theme="dark"` on the page, or on any part of it, for dark. To change a color, set its variable after these imports.

## Use

```jsx
import { ThinkingOrbs } from "kazi-ui";

<ThinkingOrbs variant="pill" state="working" label="Running the tests" />
```

`state` is `thinking`, `working`, `waiting` or `done`.

```jsx
import { Swell } from "kazi-ui";

<Swell size={160} from="center" label="Assistant" />
```

`from` is where the waves come from: a side such as `left`, a corner such as `top-right`, `center`, or an angle in degrees, clockwise from the top.

```jsx
import { Calendar } from "kazi-ui";

<Calendar mode="range" onValueChange={setRange} />
<Calendar variant="field" label="Due" onValueChange={setDue} />
```

```jsx
import { Dropdown } from "kazi-ui";

<Dropdown label="Priority" items={["Low", "Medium", "High"]} onValueChange={setPriority} />
```

```jsx
import { BellIcon } from "kazi-ui/icons";

<BellIcon />
<BellIcon variant="solid" size={20} label="Alerts" />
```

There are 285 icons, drawn for this library. They have an entry of their own, so an app only loads the ones it uses, and they need no styles.

Days are plain text, `"2026-06-24"`, so a time zone never moves them. The [docs](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md) have examples and every prop, and your editor lists them too.

Calendar and Dropdown run on [React Aria](https://react-spectrum.adobe.com/react-aria/) for keyboards and screen readers.

They need React 18.2 or later. They have no shadows or focus rings, and hold still for people who prefer less motion.

## What it does not do

It runs nothing when you install it, sends nothing anywhere and stores nothing. The code inside is not minified, so you can read all of it.

## License

MIT. The code is [on GitHub](https://github.com/shahzada-shah/kazi-ui).
