# Kazi UI

![A calendar, a glass ball, an orb of dots and a list, from Kazi UI](https://raw.githubusercontent.com/shahzada-shah/kazi-ui/main/.github/media/banner-light.png)

285 React components and 333 icons that share one set of colors, corners and motion. They work in light and dark, from the keyboard, and with a screen reader. Style them with a few props or with your own Tailwind classes.

| | | |
| :--- | :--- | ---: |
| [Actions](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#actions) | Buttons, and the menus and bars around them. | 22 |
| [Forms](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#forms) | Fields, pickers and switches. | 40 |
| [Date and time](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#date-and-time) | Calendars, schedules and times of day. | 9 |
| [Navigation](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#navigation) | Sidebars, tabs, menus and links between pages. | 16 |
| [Overlays](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#overlays) | Dialogs, popovers, tooltips and tours. | 9 |
| [Feedback](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#feedback) | Loading, progress, messages and empty pages. | 9 |
| [Data](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#data) | Tables, lists, charts and numbers. | 32 |
| [Layout](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#layout) | Cards, panels, grids and frames for an app. | 14 |
| [Media](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#media) | Images, sound and video. | 17 |
| [Motion](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#motion) | Text and views that move when they change. | 9 |
| [Touch](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#touch) | Swipes, each with a button that does the same. | 2 |
| [Chat](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#chat) | Messages, prompts and what an assistant shows. | 17 |
| [Pickers](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#pickers) | Emoji, icons and seats. | 3 |
| [Files and polls](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#files-and-polls) | Attachments, previews, polls and brackets. | 10 |
| [Collaboration](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#collaboration) | Comments, sharing and who is online. | 3 |
| [Code](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#code) | Source, diffs, logs and JSON. | 6 |
| [Agents](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#agents) | Plans, runs, approvals and costs. | 24 |
| [Commerce](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#commerce) | Prices, carts, invoices and orders. | 13 |
| [Settings](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md#settings) | Keys, permissions, webhooks and team pages. | 30 |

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

There are 333 icons, drawn for this library. They have an entry of their own, so an app only loads the ones it uses, and they need no styles. Four of them move, from `kazi-ui/icons/animated`, and `kazi-ui/icons/dynamic` picks one by its name.

Days are plain text, `"2026-06-24"`, so a time zone never moves them. The [docs](https://github.com/shahzada-shah/kazi-ui/blob/main/docs/README.md) have examples and every prop, and your editor lists them too.

Calendar and Dropdown run on [React Aria](https://react-spectrum.adobe.com/react-aria/) for keyboards and screen readers.

They need React 18.2 or later. They have no shadows or focus rings, and hold still for people who prefer less motion.

## What it does not do

It runs nothing when you install it, sends nothing anywhere and stores nothing. The code inside is not minified, so you can read all of it.

## License

MIT. The code is [on GitHub](https://github.com/shahzada-shah/kazi-ui).
