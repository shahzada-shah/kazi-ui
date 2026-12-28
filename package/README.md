# Kazi UI

[![Kazi UI. Legacy UI ends here.](https://raw.githubusercontent.com/shahzada-shah/kazi-ui/main/.github/media/readme/hero.png)](https://kaziui.com)

335 React components and 360 icons that share one set of colors, corners and motion. They work in light and dark, from the keyboard, and with a screen reader. Style them with a few props or with your own Tailwind classes.

- **[Actions](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#actions)** (22): buttons, and the menus and bars around them.
- **[Forms](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#forms)** (34): fields, pickers and switches.
- **[Pickers](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#pickers)** (8): colors, sizes, emoji, icons and seats.
- **[Date and time](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#date-and-time)** (12): calendars, schedules and times of day.
- **[Navigation](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#navigation)** (17): sidebars, tabs, menus and links between pages.
- **[Overlays](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#overlays)** (10): dialogs, popovers, tooltips and tours.
- **[Feedback](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#feedback)** (11): loading, progress, messages and empty pages.
- **[Data](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#data)** (31): tables, lists, charts and numbers.
- **[Layout](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#layout)** (18): cards, panels, grids and frames for an app.
- **[Media](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#media)** (21): images, sound and video.
- **[Motion](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#motion)** (10): text and views that move when they change.
- **[Touch](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#touch)** (3): swipes, each with a button that does the same.
- **[Chat](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#chat)** (18): messages, prompts and what an assistant shows.
- **[Agents](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#agents)** (31): plans, runs, approvals and costs.
- **[Collaboration](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#collaboration)** (8): comments, sharing, polls and who is online.
- **[Files](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#files)** (6): uploads, imports, attachments and previews.
- **[Code](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#code)** (9): source, diffs, logs, traces and JSON.
- **[Settings](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#settings)** (12): keys, permissions, webhooks and sign-in.
- **[Electrical](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#electrical)** (12): circuits, signals, panels and parts for engineers.
- **[Control room](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#control-room)** (10): readings, limits, alarms and logic for machines.
- **[Blog](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#blog)** (13): headers, quotes, footnotes and lists of articles.
- **[Commerce](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#commerce)** (11): prices, carts, invoices and orders.
- **[Games](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#games)** (8): scores, brackets, inventories and maps.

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

Three named looks restyle everything at once. Add `@import "kazi-ui/looks.css";` and put `data-look="sheer"`, `"girder"` or `"hearth"` on the page. [See them](https://kaziui.com/docs/theming).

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

There are 360 icons, drawn for this library. They have an entry of their own, so an app only loads the ones it uses, and they need no styles. Four of them move, from `kazi-ui/icons/animated`, and `kazi-ui/icons/dynamic` picks one by its name.

Days are plain text, `"2026-06-24"`, so a time zone never moves them. The [docs](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md) have examples and every prop, and your editor lists them too.

Calendar and Dropdown run on [React Aria](https://react-spectrum.adobe.com/react-aria/) for keyboards and screen readers.

They need React 18.2 or later. They have no shadows or focus rings, and hold still for people who prefer less motion.

## What it does not do

It runs nothing when you install it, sends nothing anywhere and stores nothing. The code inside is not minified, so you can read all of it.

## License

MIT. The code is [on GitHub](https://github.com/shahzada-shah/kazi-ui).
