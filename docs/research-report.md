# Research Report

A report with numbered sources and the steps that led to it.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/research-report-dark.png"><img src="../.github/media/research-report-light.png" alt="Research Report" width="560"></picture>

- What was done for it, step by step
- Numbers in the words that go to their source
- All sources that were read, with links
- A state while it is still being written
- Your own headings, lists and paragraphs

## When to use it

- **Use it when:** An assistant has read a lot, and people want to check it.
- **Use something else when:** It is a short answer. Use Citations.

## Usage

```tsx
import { ResearchReport } from "kazi-ui";

export function Example() {
  return (
    <ResearchReport
      title="Which pier should get the new ferry?"
      description="Three sources, read on June 12"
      plan={[
        { text: "Read the counts of last summer" },
        { text: "Compare the piers" },
        { text: "Write it down" },
      ]}
      sources={[
        {
          title: "Passengers in 2025",
          href: "https://harbor.example/2025",
          detail: "harbor.example",
        },
        {
          title: "Depth of the piers",
          href: "https://maps.example/depth",
          detail: "maps.example",
        },
        { title: "Letters from North Pier", detail: "Town archive" },
      ]}
    >
      <p>
        North Pier should get it. It had the most people for each crossing last
        summer [1], and people there have asked for more since spring [3].
      </p>
      <p>
        West Bay is busier in all, but its water is too low for the new boat at
        low tide [1, 2].
      </p>
    </ResearchReport>
  );
}
```

## Examples

### Still at it

The plan shows how far it is.

```tsx
<ResearchReport
  busy
  defaultOpen
  title="Night crossings in other towns"
  plan={[
    { text: "Find towns with night ferries" },
    { text: "Read their prices", state: "current" },
    { text: "Write it down", state: "waiting" },
  ]}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Report"` | What was asked. |
| `description` | `ReactNode` |  | A line under it, such as when it was made. |
| `plan` | `readonly ResearchStep[]` | `[]` | What was done for it, step by step. |
| `sources` | `readonly Source[]` | `[]` | What was read, in the order of its numbers. |
| `children` | `ReactNode` |  | The report. Write `[1]` where the first source belongs, and `[1, 3]` for two of them. |
| `busy` | `boolean` | `false` | It is still being written. |
| `defaultOpen` | `boolean` | `false` | The plan and the sources are open at the start. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<article>` does.

[Back to the docs](README.md)
