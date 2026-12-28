<h1><a href="https://kaziui.com"><picture><source media="(prefers-reduced-motion: reduce)" srcset=".github/media/readme/hero.png"><img src=".github/media/readme/hero.webp" alt="Kazi UI. Legacy UI ends here. A switch of brushed metal with the letter K on its knob turns the page from dark to light." width="100%"></picture></a></h1>

<p align="center">
<a href="https://www.npmjs.com/package/kazi-ui"><img src="https://img.shields.io/npm/v/kazi-ui?style=flat-square&label=npm&labelColor=0e0e10&color=0e0e10" alt="The newest version on npm"></a>
<img src="https://img.shields.io/badge/React-18.2_and_19-0e0e10?style=flat-square" alt="React 18.2 and 19">
<img src="https://img.shields.io/badge/TypeScript-every_option_typed-0e0e10?style=flat-square" alt="TypeScript every option typed">
<img src="https://img.shields.io/badge/Tailwind_CSS-4,_or_none-0e0e10?style=flat-square" alt="Tailwind CSS 4, or none">
<img src="https://img.shields.io/badge/License-MIT-0e0e10?style=flat-square" alt="License MIT">
</p>

<h3 align="center"><a href="https://kaziui.com">See all of it running on kaziui.com</a></h3>

<p align="center">
<a href="#install">Install</a> &nbsp;·&nbsp; <a href="#whole-screens">Screens</a> &nbsp;·&nbsp; <a href="#four-looks">Looks</a> &nbsp;·&nbsp; <a href="#components">Components</a> &nbsp;·&nbsp; <a href="docs/README.md">Docs</a> &nbsp;·&nbsp; <a href="package/CHANGELOG.md">Changelog</a>
</p>

<br>

Premium React components with real motion, fine lines and every detail finished. They share one set of colors, corners and movement, so a screen made of them looks designed and not collected.

<table>
<tr>
<td align="center" width="25%"><h3>335</h3><sub>components<br>in 23 groups</sub></td>
<td align="center" width="25%"><h3>360</h3><sub>icons, drawn<br>for this library</sub></td>
<td align="center" width="25%"><h3>4</h3><sub>looks, each in<br>light and dark</sub></td>
<td align="center" width="25%"><h3>0</h3><sub>scripts run<br>on install</sub></td>
</tr>
</table>

```jsx
import { Calendar, Dropdown, ThinkingOrbs } from "kazi-ui";

<ThinkingOrbs variant="pill" state="working" label="Running the tests" />
<Calendar variant="field" mode="range" label="Dates" onValueChange={setDates} />
<Dropdown label="Priority" items={["Low", "Medium", "High"]} onValueChange={setPriority} />
```

## Whole screens

Every part of these screens comes from this library.

<p align="center">
<a href="https://kaziui.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/screen-dashboard-dark.webp"><img src=".github/media/readme/screen-dashboard-light.webp" alt="A dashboard for a harbor: passengers by hour, boats on time and the busiest lines" width="100%"></picture></a>
<a href="https://kaziui.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/screen-crm-dark.webp"><img src=".github/media/readme/screen-crm-light.webp" alt="A board of bookings, with the notes on one of them beside it" width="49%"></picture></a>
<a href="https://kaziui.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/screen-mail-dark.webp"><img src=".github/media/readme/screen-mail-light.webp" alt="A mailbox with one message open, and room for an answer" width="49%"></picture></a>
<a href="https://kaziui.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/screen-finance-dark.webp"><img src=".github/media/readme/screen-finance-light.webp" alt="Accounts, what came in and went out, and budgets" width="49%"></picture></a>
<a href="https://kaziui.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/screen-chat-dark.webp"><img src=".github/media/readme/screen-chat-light.webp" alt="A conversation with an assistant that names its sources" width="49%"></picture></a>
</p>

## Four looks

The same screen, with one attribute changed. Without a name, buttons and text are black and white, and color shows what is live.

```html
<html data-look="hearth" data-theme="dark">
```

<table>
<tr>
<td align="center" width="33%"><a href="docs/theme.md#named-looks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/look-sheer-dark.webp"><img src=".github/media/readme/look-sheer-light.webp" alt="The dashboard in Sheer, like clear glass" width="100%"></picture></a><br><b>Sheer</b><br><sub>Clear glass</sub></td>
<td align="center" width="33%"><a href="docs/theme.md#named-looks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/look-girder-dark.webp"><img src=".github/media/readme/look-girder-light.webp" alt="The dashboard in Girder, with hard edges" width="100%"></picture></a><br><b>Girder</b><br><sub>Hard edges</sub></td>
<td align="center" width="33%"><a href="docs/theme.md#named-looks"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/readme/look-hearth-dark.webp"><img src=".github/media/readme/look-hearth-light.webp" alt="The dashboard in Hearth, soft and warm" width="100%"></picture></a><br><b>Hearth</b><br><sub>Soft and warm</sub></td>
</tr>
</table>

## Components

<p align="center">
<a href="docs/thinking-orbs.md"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/media/thinking-orbs-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset=".github/media/thinking-orbs-light.png"><source media="(prefers-color-scheme: dark)" srcset=".github/media/thinking-orbs-dark.webp"><img src=".github/media/thinking-orbs-light.webp" alt="Thinking Orbs, moving" width="49%"></picture></a>
<a href="docs/swell.md"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset=".github/media/swell-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset=".github/media/swell-light.png"><source media="(prefers-color-scheme: dark)" srcset=".github/media/swell-dark.webp"><img src=".github/media/swell-light.webp" alt="Swell, a ball of liquid glass, moving" width="49%"></picture></a>
<a href="docs/calendar.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/calendar-dark.png"><img src=".github/media/calendar-light.png" alt="Calendar" width="32%"></picture></a>
<a href="docs/activity-rings.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/activity-rings-dark.png"><img src=".github/media/activity-rings-light.png" alt="Activity Rings" width="32%"></picture></a>
<a href="docs/chart.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/chart-dark.png"><img src=".github/media/chart-light.png" alt="Chart" width="32%"></picture></a>
<a href="docs/trace-waterfall.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/trace-waterfall-dark.png"><img src=".github/media/trace-waterfall-light.png" alt="Trace Waterfall" width="32%"></picture></a>
<a href="docs/agent-plan.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/agent-plan-dark.png"><img src=".github/media/agent-plan-light.png" alt="Agent Plan" width="32%"></picture></a>
<a href="docs/code-diff.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/code-diff-dark.png"><img src=".github/media/code-diff-light.png" alt="Code Diff" width="32%"></picture></a>
<a href="docs/invoice-card.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/invoice-card-dark.png"><img src=".github/media/invoice-card-light.png" alt="Invoice Card" width="32%"></picture></a>
<a href="docs/seat-picker.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/seat-picker-dark.png"><img src=".github/media/seat-picker-light.png" alt="Seat Picker" width="32%"></picture></a>
<a href="docs/heatmap-calendar.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/heatmap-calendar-dark.png"><img src=".github/media/heatmap-calendar-light.png" alt="Heatmap Calendar" width="32%"></picture></a>
</p>

| | | |
| :--- | :--- | ---: |
| [Actions](docs/README.md#actions) | Buttons, and the menus and bars around them. | 22 |
| [Forms](docs/README.md#forms) | Fields, pickers and switches. | 34 |
| [Pickers](docs/README.md#pickers) | Colors, sizes, emoji, icons and seats. | 8 |
| [Date and time](docs/README.md#date-and-time) | Calendars, schedules and times of day. | 12 |
| [Navigation](docs/README.md#navigation) | Sidebars, tabs, menus and links between pages. | 17 |
| [Overlays](docs/README.md#overlays) | Dialogs, popovers, tooltips and tours. | 10 |
| [Feedback](docs/README.md#feedback) | Loading, progress, messages and empty pages. | 11 |
| [Data](docs/README.md#data) | Tables, lists, charts and numbers. | 31 |
| [Layout](docs/README.md#layout) | Cards, panels, grids and frames for an app. | 18 |
| [Media](docs/README.md#media) | Images, sound and video. | 21 |
| [Motion](docs/README.md#motion) | Text and views that move when they change. | 10 |
| [Touch](docs/README.md#touch) | Swipes, each with a button that does the same. | 3 |
| [Chat](docs/README.md#chat) | Messages, prompts and what an assistant shows. | 18 |
| [Agents](docs/README.md#agents) | Plans, runs, approvals and costs. | 31 |
| [Collaboration](docs/README.md#collaboration) | Comments, sharing, polls and who is online. | 8 |
| [Files](docs/README.md#files) | Uploads, imports, attachments and previews. | 6 |
| [Code](docs/README.md#code) | Source, diffs, logs, traces and JSON. | 9 |
| [Settings](docs/README.md#settings) | Keys, permissions, webhooks and sign-in. | 12 |
| [Electrical](docs/README.md#electrical) | Circuits, signals, panels and parts for engineers. | 12 |
| [Control room](docs/README.md#control-room) | Readings, limits, alarms and logic for machines. | 10 |
| [Blog](docs/README.md#blog) | Headers, quotes, footnotes and lists of articles. | 13 |
| [Commerce](docs/README.md#commerce) | Prices, carts, invoices and orders. | 11 |
| [Games](docs/README.md#games) | Scores, brackets, inventories and maps. | 8 |

Each one has [a page](docs/README.md) with a picture, examples and every option.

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

- **Works without a mouse.** Every component can be used from the keyboard and says what it is to a screen reader. Calendar and Dropdown run on [React Aria](https://react-spectrum.adobe.com/react-aria/).
- **Light and dark.** Put `data-theme="dark"` on the page, or on any part of it. Set one component apart with `theme`.
- **Yours to restyle.** Your classes win over the built-in ones, and every color is [a variable you can set](docs/theme.md).
- **Calm.** Thin lines and surfaces in place of shadows and glow. Everything holds still for people who prefer less motion.
- **Nothing hidden.** It runs nothing when you install it, sends nothing anywhere, and ships as code you can read.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, and what a component needs before it goes in. The [code of conduct](CODE_OF_CONDUCT.md) says how we treat each other. Found a security problem? [SECURITY.md](SECURITY.md) says how to report it.

## License

[MIT](LICENSE). Copyright © 2026 Shahzada Shah.
