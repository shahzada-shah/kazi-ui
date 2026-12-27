# Tool Call

One tool an agent used. It opens to show the input and the result.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/tool-call-dark.png"><img src="../.github/media/tool-call-light.png" alt="Tool Call" width="560"></picture>

- Running, done, failed or waiting, by shape and in words
- Opens to what went in and what came out
- Text or JSON

## When to use it

- **Use it when:** An agent uses a tool, and people may want to look.
- **Use something else when:** It needs a yes first. Use Approval Card.

## Usage

```tsx
import { ToolCall } from "kazi-ui";

export function Example() {
  return (
    <ToolCall
      name="find_departures"
      detail="Bay line, Friday"
      defaultOpen
      input={{ line: "bay", day: "friday" }}
      output="09:20, 09:40, 10:05"
    />
  );
}
```

## Examples

### Every state

A row without anything to show does not open.

```tsx
<div className="grid w-full max-w-sm gap-2">
  <ToolCall name="read_timetable" status="done" />
  <ToolCall name="ask_weather" status="running" />
  <ToolCall name="book_seats" status="waiting" />
  <ToolCall
    name="send_mail"
    status="failed"
    output="The address does not exist."
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | `string` | `"tool"` | The name of the tool. |
| `detail` | `ReactNode` |  | What it is used for this time, in a few words. |
| `status` | `"running" \| "done" \| "failed" \| "waiting"` | `"done"` | How it goes. |
| `statusLabel` | `string` |  | Says the status, for another language. |
| `input` | `unknown` |  | What went in. Text, or anything that can be written as JSON. |
| `output` | `unknown` |  | What came out. |
| `open` | `boolean` |  | Whether both show, when you keep it yourself. |
| `defaultOpen` | `boolean` | `false` | Whether they show at the start. |
| `onOpenChange` | `(open: boolean) => void` |  | Called when it opens or closes. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Enter, Space`: Opens and closes it

[Back to the docs](README.md)
