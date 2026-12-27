# Token Budget

Tokens and cost of a run, by step or by model.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/token-budget-dark.png"><img src="../.github/media/token-budget-light.png" alt="Token Budget" width="560"></picture>

- Input, output and cached, apart and together
- By step or by model
- The cost, from the prices you give it
- Scrolls inside itself on a phone

## When to use it

- **Use it when:** Someone pays for what an agent does.
- **Use something else when:** You show how full a conversation is. Use Context Meter.

## Usage

```tsx
import { TokenBudget } from "kazi-ui";

export function Example() {
  return (
    <TokenBudget
      uses={[
        {
          step: "Read the timetable",
          model: "Harbor Small",
          input: 18200,
          output: 640,
          cached: 12000,
        },
        {
          step: "Plan the day",
          model: "Harbor Large",
          input: 9400,
          output: 2100,
        },
        {
          step: "Write the message",
          model: "Harbor Small",
          input: 3100,
          output: 420,
          cached: 2800,
        },
      ]}
      prices={{
        "Harbor Small": { input: 3, output: 15, cached: 0.3 },
        "Harbor Large": { input: 10, output: 40, cached: 1 },
      }}
    />
  );
}
```

## Examples

### Only the counts

Without prices there is no cost.

```tsx
<TokenBudget
  title="This week"
  uses={[
    { step: "Monday", input: 42000, output: 5100 },
    { step: "Tuesday", input: 38500, output: 4700 },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What stands over it. |
| `uses` | `readonly TokenUse[]` |  | What was used, step by step. |
| `prices` | `Readonly<Record<string, TokenPrice>>` |  | What a million tokens of each model cost, by its name. Without them, there is no cost. |
| `defaultGroup` | `"step" \| "model"` |  | Puts the rows together by step or by model at the start. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
