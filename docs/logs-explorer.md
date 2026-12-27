# Logs Explorer

Log lines with search and a filter for each level.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/logs-explorer-dark.png"><img src="../.github/media/logs-explorer-light.png" alt="Logs Explorer" width="560"></picture>

- Search the words and the source
- Show or hide each level, with how many there are
- Times down to the millisecond, in the zone you name
- Thousands of lines without a slow page

## When to use it

- **Use it when:** Someone looks for what went wrong.
- **Use something else when:** You show what people did. Use Timeline.

## Usage

```tsx
import { LogsExplorer } from "kazi-ui";

export function Example() {
  return (
    <LogsExplorer
      entries={[
        {
          id: "1",
          time: "2027-05-04T07:40:02.120Z",
          level: "info",
          source: "gate",
          text: "North pier opened",
        },
        {
          id: "2",
          time: "2027-05-04T07:41:15.480Z",
          level: "warn",
          source: "ticket",
          text: "Printer is low on paper",
        },
        {
          id: "3",
          time: "2027-05-04T07:43:09.002Z",
          level: "error",
          source: "gate",
          text: "West pier did not answer after 3 tries",
        },
        {
          id: "4",
          time: "2027-05-04T07:43:40.310Z",
          level: "info",
          source: "gate",
          text: "West pier opened",
        },
      ]}
    />
  );
}
```

## Examples

### Only what matters

The other levels are one press away.

```tsx
<LogsExplorer
  label="Errors"
  defaultLevels={["error"]}
  entries={[
    { id: "1", time: "2027-05-04T07:40:02.120Z", text: "Started" },
    {
      id: "2",
      time: "2027-05-04T07:43:09.002Z",
      level: "error",
      text: "West pier did not answer",
    },
  ]}
/>
```

### Nothing yet

It says so.

```tsx
<LogsExplorer
  hideFilters
  entries={[]}
  empty="Nothing was written down today"
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `entries` | `readonly Entry[]` | `[]` | What happened, the oldest first. |
| `label` | `string` | `"Logs"` | What it holds, for screen readers. |
| `levels` | `readonly LogLevel[]` | `ALL` | The levels people can pick from. |
| `defaultLevels` | `readonly LogLevel[]` |  | The levels that show at the start. Left out, all of them do. |
| `hideFilters` | `boolean` | `false` | Leaves out the field and the levels. |
| `maxHeight` | `string` | `"24rem"` | The most it is high, such as `24rem`. It scrolls after that. |
| `timeZone` | `string` | `"UTC"` | The time zone of the times. |
| `empty` | `ReactNode` | `"Nothing yet"` | What it says while there is nothing. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
