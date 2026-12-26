# Working on Kazi UI

You need Node 22.18 or later.

```bash
npm install
npm test          # uses each component with a mouse, the keyboard and a finger
npm run types
npm run lint
npm run package   # builds the npm package and checks it
```

GitHub runs the same on every change.

| Where | What |
| --- | --- |
| `src/components/ui` | The components, one file each, and the parts they are made of |
| `src/theme` | The colors, type and motion they share |
| `tests` | What each component has to do |
| `package` | How the npm package is built and checked |
| `docs` | How to use it, with a page for each component |

## Before a component goes in

- It works with only a keyboard, and a screen reader can say what it is.
- It looks right in every mode it offers, with Tailwind and without. If it does not look good in light or in dark, leave that mode out, and give it a surface of its own.
- It holds still for people who prefer less motion.
- It has no shadow, glow or focus ring. Thin borders and surfaces do that work.
- It uses the colors in `src/theme`, never one of its own.
- It has tests for what people do with it.

`npm run package` checks several of these and says what to change.

## Small or large

For a fix, open a pull request. For a new option or a new component, open an issue first, so nobody builds something that does not fit.

Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

A new version goes out as [docs/releasing.md](docs/releasing.md) describes.
