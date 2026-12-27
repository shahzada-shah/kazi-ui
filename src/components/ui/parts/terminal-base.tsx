"use client";

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { lineInside } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { CopyButton } from "./copy-button";
import { dress, panel } from "./dress";
import { TerminalIcon } from "./signs";

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";
export type TerminalEntry = {
  /** What someone typed. */
  command?: string;
  /** What came back. */
  output?: string;
  /** Something went wrong. It says so in words too. */
  failed?: boolean;
};

export type TerminalBaseProps<Entry extends TerminalEntry = TerminalEntry> = Omit<
  ComponentProps<"figure">,
  "children" | "title"
> &
  Look & {
    /** What was typed and what came back, in order. A text is one command. */
    entries?: string | readonly (string | Entry)[];
    /** Adds a tab for each package manager, and writes the npm commands the way each of them does. */
    managers?: boolean | readonly PackageManager[];
    /** The package manager that is picked, when you keep it yourself. */
    manager?: PackageManager;
    /** The one that is picked at the start. */
    defaultManager?: PackageManager;
    /** Called when another one is picked. */
    onManagerChange?: (manager: PackageManager) => void;
    /** What stands over it, in place of the word Terminal. */
    title?: string;
    /** What stands before a command. It is not copied. */
    prompt?: string;
    /** Leaves out the button that copies the commands. */
    hideCopy?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** The most it is high, such as `20rem`. It scrolls after that. */
    maxHeight?: string;
  };

const ALL: readonly PackageManager[] = ["npm", "pnpm", "yarn", "bun"];
const sizes = {
  small: "text-[0.75rem] leading-5",
  medium: "text-[0.8125rem] leading-[1.375rem]",
  large: "text-sm leading-6",
};

/** An npm command, the way another package manager says it. Everything else stays as it is. */
export function translate(command: string, manager: PackageManager) {
  if (manager === "npm") return command;
  const [, tool, rest = ""] = /^(npm|npx)\s+([\s\S]*)$/.exec(command) ?? [];
  if (tool === "npx")
    return `${{ pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" }[manager]} ${rest.replace(/^(-y|--yes)\s+/, "")}`;
  if (!tool) return command;
  const [verb, ...words] = rest.split(/\s+/);
  const after = words.length ? ` ${words.join(" ")}` : "";
  if (/^(install|i|add)$/.test(verb)) {
    if (!words.some((word) => !word.startsWith("-"))) return `${manager} install${after}`;
    return `${manager} add${after.replace(/ (--save-dev|-D)\b/, manager === "bun" ? " -d" : " -D").replace(/ (--save|-S)\b/, "")}`;
  }
  if (verb === "ci") return `${manager} install --frozen-lockfile`;
  if (/^(uninstall|remove|rm|un)$/.test(verb)) return `${manager} remove${after}`;
  if (verb === "run") return `${manager} ${manager === "bun" ? "run " : ""}${words.join(" ").replace(/ -- /, " ")}`;
  if (verb === "create" || verb === "init")
    return words.length ? `${manager} create ${words.join(" ").replace(/ -- /, " ")}` : `${manager} init`;
  return `${manager} ${rest}`;
}

export function TerminalBase<Entry extends TerminalEntry>({
  entries = [],
  managers = false,
  manager,
  defaultManager,
  onManagerChange,
  title = "Terminal",
  prompt = "$",
  hideCopy = false,
  size = "medium",
  maxHeight,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  under,
  live = false,
  extra,
  show,
  ...props
}: TerminalBaseProps<Entry> & {
  /** Stands at the top, before the button that copies. */
  tools?: ReactNode;
  /** Stands under the head. */
  under?: ReactNode;
  /** More is still coming. New lines are read out, and the end stays in view. */
  live?: boolean;
  /** Stands at the end of a command. */
  extra?: (entry: Entry, index: number) => ReactNode;
  /** Picks and marks the lines of an output. */
  show?: (output: string) => ReactNode;
}) {
  const base = useId();
  const looks = { accent, theme, motion, corners };
  const offered = managers === true ? ALL : managers || [];
  const [picked, setPicked] = useKept<PackageManager>(manager, defaultManager ?? offered[0] ?? "npm", onManagerChange);
  const list = (typeof entries === "string" ? entries.split("\n") : entries).map((entry) =>
    typeof entry === "string" ? ({ command: entry } as Entry) : entry,
  );
  const written = list.map((entry) => ({
    entry,
    command:
      entry.command === undefined ? undefined : offered.length ? translate(entry.command, picked) : entry.command,
  }));
  const commands = written.flatMap(({ command }) => (command === undefined ? [] : [command]));
  const box = useRef<HTMLDivElement>(null);
  const end = useRef(true);
  useEffect(() => {
    const element = box.current;
    if (live && element && end.current) element.scrollTop = element.scrollHeight;
  });
  return (
    <figure
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "m-0 flex w-full min-w-0 flex-col overflow-clip text-start [--fill:var(--btn-well)]",
      )}
    >
      <figcaption className="flex min-h-10 items-center gap-2.5 border-b border-(--btn-line) ps-4 pe-1.5 text-[0.8125rem]">
        {offered.length > 0 ? (
          <div
            role="tablist"
            aria-label="Package manager"
            onKeyDown={(event) => {
              const next = rove(event);
              if (next) setPicked(next as PackageManager);
            }}
            className="-ms-2 flex min-w-0 flex-1 gap-0.5 overflow-x-auto [scrollbar-width:none]"
          >
            {offered.map((each) => (
              <button
                key={each}
                type="button"
                role="tab"
                id={`${base}-${each}`}
                aria-selected={each === picked}
                aria-controls={`${base}-panel`}
                tabIndex={each === picked ? 0 : -1}
                data-item={each}
                onClick={() => setPicked(each)}
                className={cn(
                  "h-7 cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] px-2 font-mono text-[0.75rem] transition-colors duration-150",
                  each === picked
                    ? "bg-(--btn-on-soft) text-(--btn-text)"
                    : "text-(--btn-muted) hover:text-(--btn-text)",
                  lineInside,
                )}
              >
                {each}
              </button>
            ))}
          </div>
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <TerminalIcon size="1rem" className="shrink-0 text-(--btn-muted)" />
            <span className="truncate">{title}</span>
          </span>
        )}
        {tools}
        {!hideCopy && commands.length > 0 && (
          <CopyButton
            {...looks}
            value={commands.join("\n")}
            label={commands.length > 1 ? "Copy the commands" : "Copy the command"}
          />
        )}
      </figcaption>
      {under}
      <div
        ref={box}
        id={`${base}-panel`}
        role={offered.length ? "tabpanel" : live ? "log" : "region"}
        aria-label={offered.length ? undefined : title}
        aria-labelledby={offered.length ? `${base}-${picked}` : undefined}
        tabIndex={0}
        onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) =>
          void (end.current = scrollHeight - scrollTop - clientHeight < 24)
        }
        className={cn(
          "grid min-h-0 content-start gap-1 overflow-auto overscroll-x-contain px-4 py-3.5 font-mono tracking-normal [contain:inline-size] [scrollbar-width:thin] [tab-size:4]",
          sizes[size],
          lineInside,
        )}
        style={{ maxHeight }}
      >
        {written.map(({ entry, command }, index) => (
          <div key={index} className="grid gap-1 not-first:[&:has(>[data-command])]:mt-2">
            {command !== undefined && (
              <div data-command="" className="flex w-fit min-w-full gap-[1ch]">
                <span aria-hidden className="text-(--btn-muted) select-none">
                  {prompt}
                </span>
                <code className="flex-1 font-[inherit] whitespace-pre">{command}</code>
                {extra?.(entry, index)}
              </div>
            )}
            {entry.output !== undefined && (
              <pre
                className={cn(
                  "m-0 w-fit min-w-full font-[inherit] whitespace-pre",
                  entry.failed ? "text-(--btn-red)" : "text-(--btn-muted)",
                )}
              >
                {entry.failed && <span className="sr-only">Failed: </span>}
                {show?.(entry.output) ?? entry.output}
              </pre>
            )}
          </div>
        ))}
        {live && <span aria-hidden className="block h-[1.2em] w-[1ch] bg-(--btn-muted) motion-safe:animate-pulse" />}
      </div>
    </figure>
  );
}
