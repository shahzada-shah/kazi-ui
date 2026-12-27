<h1><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/banner-dark.png"><img src=".github/media/banner-light.png" alt="Kazi UI. React components with some life in them. For agents, and the app around them." width="100%"></picture></h1>

<p align="center">
<a href="#install">Install</a> &nbsp;·&nbsp; <a href="#components">Components</a> &nbsp;·&nbsp; <a href="docs/README.md">Docs</a> &nbsp;·&nbsp; <a href="docs/theme.md">Theme</a> &nbsp;·&nbsp; <a href="package/CHANGELOG.md">Changelog</a> &nbsp;·&nbsp; <a href="CONTRIBUTING.md">Contributing</a>
</p>

Kazi UI is a set of 285 React components and 333 icons that share one set of colors, corners and motion. They work in light and dark, from the keyboard, and with a screen reader. Style them with a few props or with your own Tailwind classes.

```jsx
import { Calendar, Dropdown, ThinkingOrbs } from "kazi-ui";

<ThinkingOrbs variant="pill" state="working" label="Running the tests" />
<Calendar variant="field" mode="range" label="Dates" onValueChange={setDates} />
<Dropdown label="Priority" items={["Low", "Medium", "High"]} onValueChange={setPriority} />
```

## Components

<p align="center">
<a href="docs/thinking-orbs.md"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/media/thinking-orbs-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset=".github/media/thinking-orbs-light.png"><source media="(prefers-color-scheme: dark)" srcset=".github/media/thinking-orbs-dark.webp"><img src=".github/media/thinking-orbs-light.webp" alt="Thinking Orbs: a ball of dots that turns into rings, a wave and a check mark as the work moves on" width="49%"></picture></a>
<a href="docs/swell.md"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/media/swell-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset=".github/media/swell-light.png"><source media="(prefers-color-scheme: dark)" srcset=".github/media/swell-dark.webp"><img src=".github/media/swell-light.webp" alt="Swell: a glass ball with ripples that travel across it" width="49%"></picture></a>
<a href="docs/calendar.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/calendar-dark.png"><img src=".github/media/calendar-light.png" alt="Calendar: June, with the 16th to the 25th picked" width="49%"></picture></a>
<a href="docs/dropdown.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/dropdown-dark.png"><img src=".github/media/dropdown-light.png" alt="Dropdown: an open menu with Rename, Duplicate, Move, Share and Archive" width="49%"></picture></a>
<a href="docs/input.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/input-dark.png"><img src=".github/media/input-light.png" alt="Input: an email, an address and a city" width="49%"></picture></a>
<a href="docs/dialog.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/dialog-dark.png"><img src=".github/media/dialog-light.png" alt="Dialog: Invite people, with a field and two buttons" width="49%"></picture></a>
<a href="docs/accordion.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/accordion-dark.png"><img src=".github/media/accordion-light.png" alt="Accordion: build, test and deploy, with the build open" width="49%"></picture></a>
<a href="docs/progress.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/progress-dark.png"><img src=".github/media/progress-light.png" alt="Progress: two bars and a ring" width="49%"></picture></a>
</p>

| | | |
| :--- | :--- | ---: |
| [Actions](docs/README.md#actions) | Buttons, and the menus and bars around them. | 22 |
| [Forms](docs/README.md#forms) | Fields, pickers and switches. | 40 |
| [Date and time](docs/README.md#date-and-time) | Calendars, schedules and times of day. | 9 |
| [Navigation](docs/README.md#navigation) | Sidebars, tabs, menus and links between pages. | 16 |
| [Overlays](docs/README.md#overlays) | Dialogs, popovers, tooltips and tours. | 9 |
| [Feedback](docs/README.md#feedback) | Loading, progress, messages and empty pages. | 9 |
| [Data](docs/README.md#data) | Tables, lists, charts and numbers. | 32 |
| [Layout](docs/README.md#layout) | Cards, panels, grids and frames for an app. | 14 |
| [Media](docs/README.md#media) | Images, sound and video. | 17 |
| [Motion](docs/README.md#motion) | Text and views that move when they change. | 9 |
| [Touch](docs/README.md#touch) | Swipes, each with a button that does the same. | 2 |
| [Chat](docs/README.md#chat) | Messages, prompts and what an assistant shows. | 17 |
| [Pickers](docs/README.md#pickers) | Emoji, icons and seats. | 3 |
| [Files and polls](docs/README.md#files-and-polls) | Attachments, previews, polls and brackets. | 10 |
| [Collaboration](docs/README.md#collaboration) | Comments, sharing and who is online. | 3 |
| [Code](docs/README.md#code) | Source, diffs, logs and JSON. | 6 |
| [Agents](docs/README.md#agents) | Plans, runs, approvals and costs. | 24 |
| [Commerce](docs/README.md#commerce) | Prices, carts, invoices and orders. | 13 |
| [Settings](docs/README.md#settings) | Keys, permissions, webhooks and team pages. | 30 |

## Install

```bash
npm install kazi-ui
```

Bring in the styles once, where your app starts.

**With Tailwind CSS 4**, in your CSS file:

```css
@import "tailwindcss";
@import "kazi-ui/theme.css";
@import "kazi-ui/tailwind.css";
```

**Without Tailwind**, in your main file:

```js
import "kazi-ui/variables.css";
import "kazi-ui/styles.css";
```

It works with React 18.2 or later. There is no provider to wrap your app in.

## What to expect

- **Works without a mouse.** Calendar and Dropdown run on [React Aria](https://react-spectrum.adobe.com/react-aria/) for keyboards and screen readers.
- **Light and dark.** Put `data-theme="dark"` on the page, or on any part of it. Set one component apart with `theme`.
- **Yours to restyle.** Your classes win over the built-in ones, and every color is [a variable you can set](docs/theme.md).
- **Calm.** Thin lines and surfaces in place of shadows and glow. Everything holds still for people who prefer less motion.
- **Nothing hidden.** It runs nothing when you install it, sends nothing anywhere, and ships as code you can read.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, and what a component needs before it goes in. The [code of conduct](CODE_OF_CONDUCT.md) says how we treat each other. Found a security problem? [SECURITY.md](SECURITY.md) says how to report it.

## License

[MIT](LICENSE). Copyright © 2026 Shahzada Shah.
