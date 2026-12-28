"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { dress, panel } from "./dress";
import { ChoiceMenu } from "./choice-menu";
import { CodeBlockBase } from "./code-block-base";
import { CopyButton } from "./copy-button";
import { readCsv } from "./csv";
import { MarkdownBase } from "./markdown-base";
import { DownloadIcon } from "./signs";
import { TableBase } from "./table-base";
import { ToggleGroupBase } from "./toggle-group-base";

export type ArtifactKind = "html" | "svg" | "markdown" | "table" | "code";
export type ArtifactVersion = {
  id: string;
  /** Such as `Version 2`. */ label: string;
  /** The whole text of it. */ source: string;
};
export type ArtifactView = "preview" | "source" | "both";
export type ArtifactBaseProps = Omit<ComponentProps<"section">, "children" | "title" | "defaultValue"> &
  Look & {
    /** What it is called. */
    title?: string;
    /** What the text is. A table is written with commas. */
    kind?: ArtifactKind;
    /** Its text, when there is only one version. */
    source?: string;
    /** The versions, from the oldest to the newest. */
    versions?: readonly ArtifactVersion[];
    /** The version that shows, when you keep it yourself. */
    version?: string;
    /** The version that shows at the start. Left out, it is the newest. */
    defaultVersion?: string;
    /** Runs when another version is chosen. */
    onVersionChange?: (id: string) => void;
    /** What shows, when you keep it yourself. */
    view?: ArtifactView;
    /** What shows at the start. */
    defaultView?: ArtifactView;
    /** Runs when something else shows. */
    onViewChange?: (view: ArtifactView) => void;
    /** Draws a preview of your own, such as for a kind of file only you know. */
    preview?: (source: string) => ReactNode;
    /** Lets the scripts in a web page run. They still cannot reach your page, but only do this with text you trust. */
    scripts?: boolean;
    /** The name of the file it saves. */
    file?: string;
    /** How high it is, such as `24rem`. */
    height?: string;
    /** It is still being written. */
    busy?: boolean;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  preview: "Preview",
  source: "Source",
  both: "Both",
  version: "Version",
  download: "Download",
  copy: "Copy the source",
  empty: "Nothing here yet",
};
const NONE: readonly ArtifactVersion[] = [];
const files: Record<ArtifactKind, [end: string, type: string, name: string]> = {
  html: ["html", "text/html", "HTML"],
  svg: ["svg", "image/svg+xml", "SVG"],
  markdown: ["md", "text/markdown", "Markdown"],
  table: ["csv", "text/csv", "CSV"],
  code: ["txt", "text/plain", "Code"],
};

function Preview({
  kind,
  source,
  title,
  scripts,
  looks,
}: {
  kind: ArtifactKind;
  source: string;
  title: string;
  scripts: boolean;
  looks: Look;
}) {
  // A frame with a sandbox of its own: it has no cookies, no way to this page, and runs nothing unless you say so.
  if (kind === "html")
    return (
      <iframe
        title={title}
        sandbox={scripts ? "allow-scripts" : ""}
        srcDoc={source}
        className="block size-full border-0 bg-white"
      />
    );
  // As a picture, a drawing cannot run anything or load anything.
  if (kind === "svg")
    return (
      <div className="grid size-full place-items-center overflow-auto p-6">
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`}
          alt={title}
          className="max-h-full max-w-full"
        />
      </div>
    );
  if (kind === "markdown")
    return (
      <MarkdownBase {...looks} className="mx-auto max-w-prose px-5 py-5">
        {source}
      </MarkdownBase>
    );
  const [head = [], ...rows] = readCsv(source);
  return (
    <TableBase
      {...looks}
      variant="line"
      size="small"
      caption={`${title}, preview`}
      hideCaption
      columns={head.map((name, index) => ({ key: String(index), name }))}
      rows={rows.map((row) => Object.fromEntries(row.map((cell, index) => [String(index), cell])))}
    />
  );
}

export type ArtifactParts = {
  /** Before the other buttons, while there is a preview. It gets the id of the whole thing. */
  tools?: (box: string) => ReactNode;
  /** Around the preview. */
  frame?: (preview: ReactNode) => ReactNode;
  className?: string;
  /** At the very end, inside of it. */
  end?: ReactNode;
};

export function ArtifactBase({
  title = "Artifact",
  kind = "code",
  source = "",
  versions = NONE,
  version,
  defaultVersion,
  onVersionChange,
  view,
  defaultView,
  onViewChange,
  preview,
  scripts = false,
  file,
  height = "24rem",
  busy = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: ArtifactBaseProps & { parts?: ArtifactParts }) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const box = props.id ?? `${id}-box`;
  const drawn = kind !== "code" || preview !== undefined;
  const [picked, setPicked] = useKept(version, defaultVersion ?? versions.at(-1)?.id ?? "", onVersionChange);
  const [kept, setKept] = useKept<ArtifactView>(view, defaultView ?? (drawn ? "preview" : "source"), onViewChange);
  const shown = drawn ? kept : "source";
  const text = (versions.find((each) => each.id === picked) ?? versions.at(-1))?.source ?? source;
  const [end, type, language] = files[kind];
  const save = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download =
      file ??
      `${
        title
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, "-")
          .replace(/^-|-$/g, "") || "artifact"
      }.${end}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  const picture =
    shown !== "source" &&
    (preview ? preview(text) : <Preview kind={kind} source={text} title={title} scripts={scripts} looks={looks} />);
  return (
    <section
      aria-label={title}
      aria-busy={busy || undefined}
      {...props}
      id={box}
      {...dress(
        { ...looks, className, style },
        panel,
        "@container flex w-full min-w-0 flex-col overflow-clip text-start text-sm",
        parts?.className,
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-(--btn-line) py-2 ps-4 pe-2">
        <h3 className="min-w-24 flex-1 truncate font-medium">{title}</h3>
        {versions.length > 1 && (
          <ChoiceMenu
            looks={looks}
            label={say.version}
            value={(versions.find((each) => each.id === picked) ?? versions.at(-1)!).id}
            choices={[...versions].reverse().map(({ id: value, label }) => ({ value, label }))}
            onChoose={setPicked}
          />
        )}
        {drawn && (
          <ToggleGroupBase
            {...looks}
            size="small"
            label="View"
            value={shown}
            onValueChange={(next) => next && setKept(next as ArtifactView)}
            items={(["preview", "source", "both"] as const).map((each) => ({ value: each, label: say[each] }))}
          />
        )}
        <span className="flex items-center">
          {shown !== "source" && parts?.tools?.(box)}
          <CopyButton {...looks} value={text} label={say.copy} disabled={!text} />
          <Button
            {...looks}
            size="small"
            variant="quiet"
            icon={<DownloadIcon />}
            aria-label={say.download}
            disabled={!text}
            onClick={save}
          />
        </span>
      </header>
      {text ? (
        <div
          className={cn("grid min-h-0 flex-auto auto-rows-fr", shown === "both" && "@2xl:grid-cols-2")}
          style={{ height }}
        >
          {picture && (
            <div id={`${id}-view`} className="relative min-h-0 min-w-0 overflow-auto [scrollbar-width:thin]">
              {parts?.frame?.(picture) ?? picture}
            </div>
          )}
          {shown !== "preview" && (
            <CodeBlockBase
              {...looks}
              hideCopy
              code={text}
              aria-label={language}
              maxHeight="100%"
              className={cn(
                "h-full min-h-0 rounded-none border-0",
                shown === "both" && "border-t border-(--btn-line) @2xl:border-s @2xl:border-t-0",
              )}
            />
          )}
        </div>
      ) : (
        <p className="grid place-items-center text-(--btn-muted)" style={{ height }}>
          {say.empty}
        </p>
      )}
      {parts?.end}
    </section>
  );
}
