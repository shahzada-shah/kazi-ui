# Artifact Viewer

Shows a file an assistant made, as a preview or as source.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/artifact-viewer-dark.png"><img src="../.github/media/artifact-viewer-light.png" alt="Artifact Viewer" width="560"></picture>

- Web pages, drawings, Markdown, tables and code
- The preview, the source, or both beside each other
- Every version, with the newest first
- Copy it, or save it as a file
- A web page is shown in a closed frame: it runs nothing, and cannot reach your page
- Room for a preview of your own

## When to use it

- **Use it when:** An assistant makes something people look at and take with them.
- **Use something else when:** It is a few lines of code in an answer. Use Code Block.

## Usage

```tsx
import { ArtifactViewer } from "kazi-ui";

export function Example() {
  return (
    <ArtifactViewer
      title="Harbor notes"
      kind="markdown"
      height="18rem"
      versions={[
        {
          id: "1",
          label: "Version 1",
          source: "# Harbor notes\n\nThe first ferry leaves at **6:00**.",
        },
        {
          id: "2",
          label: "Version 2",
          source:
            "# Harbor notes\n\nThe first ferry leaves at **6:00**, and the last one at **23:30**.\n\n- West Bay, every 30 minutes\n- North Pier, every hour\n- Gull Island, only in summer",
        },
      ]}
    />
  );
}
```

## Examples

### A web page

Scripts in it do not run unless you say so.

```tsx
<ArtifactViewer
  title="Ticket"
  kind="html"
  height="14rem"
  source={
    '<body style="font: 16px system-ui; padding: 24px"><h2>Day ticket</h2><p>All piers, until midnight.</p></body>'
  }
/>
```

### A table and its source

Beside each other where there is room.

```tsx
<ArtifactViewer
  title="Crossings"
  kind="table"
  defaultView="both"
  height="12rem"
  source={
    "Pier,Morning,Evening\nWest Bay,14,9\nNorth Pier,7,5\nEast Quay,6,6"
  }
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | `"Artifact"` | What it is called. |
| `kind` | `"html" \| "svg" \| "markdown" \| "table" \| "code"` | `"code"` | What the text is. A table is written with commas. |
| `source` | `string` | `""` | Its text, when there is only one version. |
| `versions` | `readonly ArtifactVersion[]` | `[]` | The versions, from the oldest to the newest. |
| `version` | `string` |  | The version that shows, when you keep it yourself. |
| `defaultVersion` | `string` |  | The version that shows at the start. Left out, it is the newest. |
| `onVersionChange` | `(id: string) => void` |  | Runs when another version is chosen. |
| `view` | `"preview" \| "source" \| "both"` |  | What shows, when you keep it yourself. |
| `defaultView` | `"preview" \| "source" \| "both"` |  | What shows at the start. |
| `onViewChange` | `(view: ArtifactView) => void` |  | Runs when something else shows. |
| `preview` | `(source: string) => ReactNode` |  | Draws a preview of your own, such as for a kind of file only you know. |
| `scripts` | `boolean` | `false` | Lets the scripts in a web page run. They still cannot reach your page, but only do this with text you trust. |
| `file` | `string` |  | The name of the file it saves. |
| `height` | `string` | `"24rem"` | How high it is, such as `24rem`. |
| `busy` | `boolean` | `false` | It is still being written. |
| `labels` | `Partial<typeof words>` |  | The words on the small parts. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

## Keyboard

- `Tab`: To the next button
- `← →`: The preview, the source, or both

[Back to the docs](README.md)
