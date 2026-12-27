# Suggestion Chips

Example prompts to start a chat with.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/suggestion-chips-dark.png"><img src="../.github/media/suggestion-chips-light.png" alt="Suggestion Chips" width="560"></picture>

- Writes the words into a Prompt Composer or any field, by its id
- Short words on the chip, and longer ones in the field
- Goes on in the next line, or in one line that can be moved
- One stop for Tab, and the arrow keys inside
- Three sizes

## When to use it

- **Use it when:** An empty chat, when people do not know what they can ask.
- **Use something else when:** They narrow down a list. Use Filter Chips.

## Usage

```tsx
"use client";

import { SuggestionChips } from "kazi-ui";

export function Example() {
  return (
    <SuggestionChips
      suggestions={[
        "When does the first ferry leave?",
        "May I bring a dog?",
        "What does a season ticket cost?",
      ]}
      onSelect={() => {}}
    />
  );
}
```

## Examples

### Into the field

Choose one, and change it before you send it.

```tsx
<div className="grid w-full max-w-lg gap-3">
  <SuggestionChips
    into="ask-the-harbor"
    suggestions={[
      {
        label: "Plan a day",
        text: "Plan a day on Gull Island for two people with bicycles.",
      },
      {
        label: "Compare tickets",
        text: "Compare the day ticket and the season ticket for ten crossings.",
      },
      "What is the weather at the pier?",
    ]}
  />
  <PromptComposer
    id="ask-the-harbor"
    label="Ask the harbor"
    placeholder="Ask anything about the ferries"
  />
</div>
```

### In one line

It can be moved with a finger.

```tsx
<div className="w-full max-w-xs">
  <SuggestionChips
    wrap={false}
    size="small"
    suggestions={["First ferry", "Last ferry", "Bicycles", "Dogs", "Prices"]}
  />
</div>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `suggestions` | `readonly (string \| PromptSuggestion)[]` | `[]` | What people can start with. |
| `into` | `string` |  | The id of a Prompt Composer or a field. The words are written there, and the cursor goes behind them. |
| `onSelect` | `(text: string) => void` |  | Runs with the words. |
| `label` | `string` | `"Suggestions"` | What they are, for screen readers. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | How large they are. |
| `wrap` | `boolean` | `true` | On a narrow screen they go on in the next line, or in one line that can be moved. |
| `disabled` | `boolean` | `false` | Off, such as while an answer is on its way. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

## Keyboard

- `Tab`: To the chips, and out of them
- `← →`: From chip to chip
- `Enter Space`: Choose one

[Back to the docs](README.md)
