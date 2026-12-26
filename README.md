<h1><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/banner-dark.png"><img src=".github/media/banner-light.png" alt="Kazi UI. React components with some life in them. For agents, and the app around them." width="100%"></picture></h1>

<p align="center">
<a href="#install">Install</a> &nbsp;·&nbsp; <a href="#components">Components</a> &nbsp;·&nbsp; <a href="docs/README.md">Docs</a> &nbsp;·&nbsp; <a href="docs/theme.md">Theme</a> &nbsp;·&nbsp; <a href="package/CHANGELOG.md">Changelog</a> &nbsp;·&nbsp; <a href="CONTRIBUTING.md">Contributing</a>
</p>

Kazi UI is a set of 24 React components and 285 icons, each one finished properly. They come styled, in light and dark, and you change them with a few plain props or your own Tailwind classes.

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
<a href="docs/accordion.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/accordion-dark.png"><img src=".github/media/accordion-light.png" alt="Accordion: dates, payment and keys, with the dates open" width="49%"></picture></a>
<a href="docs/progress.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/progress-dark.png"><img src=".github/media/progress-light.png" alt="Progress: two bars and a ring" width="49%"></picture></a>
</p>

### Actions

- **[Button](docs/button.md)** does one thing, and shows when it is busy
- **[Button Group](docs/button-group.md)** joins buttons that belong together
- **[Close Button](docs/close-button.md)** is the cross that puts something away
- **[Toggle Button](docs/toggle-button.md)** turns one thing on and off
- **[Toggle Button Group](docs/toggle-button-group.md)** picks one or several from a short row
- **[Reaction Button](docs/reaction-button.md)** counts an emoji

### Forms

- **[Input](docs/input.md)** takes one line of text
- **[Textarea](docs/textarea.md)** takes more, and grows with it
- **[Checkbox](docs/checkbox.md)** says yes to one thing, or to several
- **[Radio Group](docs/radio-group.md)** picks one from a few
- **[Switch](docs/switch.md)** turns a setting on or off at once
- **[Dropdown](docs/dropdown.md)** picks one, picks several, or does something, with search
- **[Calendar](docs/calendar.md)** picks a day or a range

### Structure

- **[Tabs](docs/tabs.md)** shows one of several views in the same place
- **[Accordion](docs/accordion.md)** opens the parts someone wants to read
- **[Dialog](docs/dialog.md)** asks for one thing before going on, in the middle, at the side or from the bottom
- **[Tooltip](docs/tooltip.md)** says a word about what someone points at

### Feedback

- **[Avatar](docs/avatar.md)** shows who it is, alone or in a group
- **[Badge](docs/badge.md)** shows a state or a count
- **[Progress](docs/progress.md)** shows how far it is, as a bar or a ring
- **[Toast](docs/toast.md)** says what happened, and goes

### Agents and visuals

- **[Thinking Orbs](docs/thinking-orbs.md)** show what an agent is doing, and flow into a new shape as the work moves on
- **[Swell](docs/swell.md)** is a ball of liquid glass that stands for an assistant
- **[Flock](docs/flock.md)** gathers thousands of points into a shape, always on dark

### Icons

- 285 of our own, from `kazi-ui/icons`, as outline or solid in three weights

Each page has examples, every prop and the keys it listens to.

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
