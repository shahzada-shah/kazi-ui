<h1><picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/banner-dark.png"><img src=".github/media/banner-light.png" alt="Kazi UI. React components with some life in them. For agents, and the app around them." width="100%"></picture></h1>

<p align="center">
<a href="#install">Install</a> &nbsp;·&nbsp; <a href="#components">Components</a> &nbsp;·&nbsp; <a href="docs/README.md">Docs</a> &nbsp;·&nbsp; <a href="docs/theme.md">Theme</a> &nbsp;·&nbsp; <a href="package/CHANGELOG.md">Changelog</a> &nbsp;·&nbsp; <a href="CONTRIBUTING.md">Contributing</a>
</p>

Kazi UI is a small set of React components, each one finished properly. They come styled, in light and dark, and you change them with a few plain props or your own Tailwind classes.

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
</p>

- **[Thinking Orbs](docs/thinking-orbs.md)** show what an agent is doing, and flow into a new shape as the work moves on.
- **[Swell](docs/swell.md)** is a ball of liquid glass that stands for an assistant. Black in the dark, clear in the light.
- **[Calendar](docs/calendar.md)** picks a day or a range, by clicking, dragging or typing “24 to 30 june”.
- **[Dropdown](docs/dropdown.md)** picks one, picks several, or does something, with search and lists from a server.

Each page has examples, every prop and the keys it listens to.

## Install

> [!NOTE]
> The first version is not on npm yet. Until it is, build the package from this repository.

```bash
npm install
npm run package
```

Then add the file it makes to your project.

```bash
npm install ../kazi-ui/package/kazi-ui-0.1.0.tgz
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

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup, and what a component needs before it goes in. Found a security problem? [SECURITY.md](SECURITY.md) says how to report it.

## License

[MIT](LICENSE). Copyright © 2026 Shahzada Shah.
