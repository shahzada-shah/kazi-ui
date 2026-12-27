# Browser Agent View

Follows an agent that is using a website, with a way to take over.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/browser-agent-view-dark.png"><img src="../.github/media/browser-agent-view-light.png" alt="Browser Agent View" width="560"></picture>

- Where it is, what it does, and what it did before
- A live view of yours, or the picture of the last step
- People can hold it, or take the page over and give it back
- The list stays at the newest one, unless someone reads further up
- The host of the address stands out, so people see where they are

## When to use it

- **Use it when:** An agent works on a site, and people want to see it, or have to step in.
- **Use something else when:** There is nothing to look at. Use Run Controls.

## Usage

```tsx
"use client";

import { BrowserAgentView, Button, ButtonGroup, Heading } from "kazi-ui";

export function Example() {
  return (
    <BrowserAgentView
      url="https://ferries.example/book?pier=west"
      status="running"
      onPause={() => {}}
      onTakeControl={() => {}}
      steps={[
        { id: "1", label: "Opened the booking page", time: "9:41:02" },
        { id: "2", label: "Chose West Bay", time: "9:41:06" },
        { id: "3", label: "Looks for a crossing at 10:00", time: "9:41:09" },
      ]}
    >
      <div className="grid h-full content-center justify-items-center gap-4 p-6">
        <Heading level={3}>Where do you want to go?</Heading>
        <ButtonGroup>
          <Button variant="outline">West Bay</Button>
          <Button variant="outline">North Pier</Button>
        </ButtonGroup>
      </div>
    </BrowserAgentView>
  );
}
```

## Examples

### While a person has the page

Nothing the agent does until they give it back.

```tsx
<BrowserAgentView
  hideLog
  ratio="3 / 1"
  url="https://ferries.example/pay"
  status="yours"
  onHandBack={() => {}}
  steps={[{ id: "1", label: "Came to the payment" }]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `url` | `string` | `""` | The address it is at. |
| `status` | `"running" \| "paused" \| "yours" \| "done" \| "failed"` | `"running"` | How the run stands. `yours` is while a person has the page. |
| `steps` | `readonly Step[]` | `[]` | What it did so far, from the first to the last. |
| `children` | `ReactNode` |  | The page: a live view of your own. Left out, it is the picture of the last step. |
| `ratio` | `string` | `"16 / 10"` | The shape of the page, such as `16 / 10`. |
| `onPause` | `() => void` |  | Runs when someone holds it. Without it, there is no button for that. |
| `onResume` | `() => void` |  | Runs when someone lets it go on. |
| `onTakeControl` | `() => void` |  | Runs when someone wants to do the next part themselves. |
| `onHandBack` | `() => void` |  | Runs when they give the page back. |
| `hideLog` | `boolean` | `false` | Leaves out the list of what it did. |
| `label` | `string` | `"Browser of the agent"` | What it is, for screen readers. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: To the list and the buttons
- `↑  ↓`: Read through the list

[Back to the docs](README.md)
