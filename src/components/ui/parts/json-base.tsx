"use client";

import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CopyButton } from "./copy-button";
import { dress, panel } from "./dress";
import { TreeBase, type TreeBaseProps, type TreeItem } from "./tree-base";

export type JsonBaseProps = Omit<
  TreeBaseProps,
  "items" | "value" | "defaultValue" | "onValueChange" | "expanded" | "defaultExpanded" | "onExpandedChange"
> & {
  /** What to show: anything that JSON can hold. */
  data?: unknown;
  /** How many levels are open at the start. */
  depth?: number;
  /** What the outermost level is called. */
  root?: string;
  /** Says what kind each value is. */
  showTypes?: boolean;
  /** Leaves out the line at the foot, with the path and the buttons to copy. */
  hidePath?: boolean;
  /** Runs with the path of what was picked, such as `trips[0].name`, and its value. */
  onPick?: (path: string, value: unknown) => void;
};

export type JsonNode = { item: TreeItem; path: string; name: string; value: unknown; depth: number };

const kindOf = (value: unknown) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value);
const counted = (value: object) => {
  const size = Array.isArray(value) ? value.length : Object.keys(value).length;
  return Array.isArray(value) ? `${size} ${size === 1 ? "item" : "items"}` : `${size} ${size === 1 ? "key" : "keys"}`;
};
/** How a value is written. What leads back to itself is written as "…". */
export function writeJson(value: unknown) {
  const above: unknown[] = [];
  const written = JSON.stringify(
    value,
    function (this: unknown, _key, inside: unknown) {
      while (above.length > 0 && above[above.length - 1] !== this) above.pop();
      if (typeof inside !== "object" || inside === null) return typeof inside === "bigint" ? String(inside) : inside;
      if (above.includes(inside)) return "…";
      above.push(inside);
      return inside;
    },
    2,
  );
  return written ?? String(value);
}
const plain = /^[A-Za-z_$][\w$]*$/;

/** Every level, one after another, with the path that leads to it. */
export function readTree(data: unknown, root: string) {
  const nodes = new Map<string, JsonNode>();
  const seen = new Set<object>();
  const walk = (value: unknown, name: string, path: string, depth: number): TreeItem => {
    const deep = typeof value === "object" && value !== null;
    // A circle has no end, so it stops the second time.
    const again = deep && seen.has(value);
    if (deep) seen.add(value);
    const item: TreeItem = { id: path, label: name };
    if (deep && !again)
      item.items = Object.entries(value).map(([key, inside]) =>
        walk(
          inside,
          key,
          Array.isArray(value)
            ? `${path}[${key}]`
            : plain.test(key)
              ? path
                ? `${path}.${key}`
                : key
              : `${path}[${JSON.stringify(key)}]`,
          depth + 1,
        ),
      );
    if (deep) seen.delete(value);
    nodes.set(path, { item, path, name, value: again ? "…" : value, depth });
    return item;
  };
  return { items: [walk(data, root, "", 0)], nodes };
}

export function JsonBase({
  data,
  depth = 1,
  root = "root",
  showTypes = false,
  hidePath = false,
  onPick,
  label = "Data",
  size = "small",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  mark,
  open: given,
  onOpen,
  ...props
}: JsonBaseProps & {
  /** Stands over the tree. */
  tools?: ReactNode;
  /** Draws words that were searched for. */
  mark?: (text: string) => ReactNode;
  /** The paths that are open. */
  open?: readonly string[];
  onOpen?: (paths: readonly string[]) => void;
}) {
  const looks = { accent, theme, motion, corners };
  const { items, nodes } = useMemo(() => readTree(data ?? {}, root), [data, root]);
  const [kept, setKept] = useState<readonly string[]>(() =>
    [...nodes.values()].filter((node) => node.item.items && node.depth < depth).map(({ path }) => path),
  );
  const [picked, setPicked] = useState("");
  const now = nodes.get(picked);
  const written = useMemo(() => writeJson(now ? now.value : data), [now, data]);
  const draw = mark ?? ((text: string) => text);
  return (
    <div
      {...dress(
        { ...looks, className, style },
        panel,
        "flex w-full min-w-0 flex-col overflow-clip text-start [--fill:var(--btn-well)]",
      )}
    >
      {tools}
      <div className="min-h-0 flex-1 overflow-auto p-1.5 [scrollbar-width:thin]">
        <TreeBase
          {...looks}
          {...props}
          label={label}
          size={size}
          items={items}
          value={picked}
          onValueChange={(path) => {
            setPicked(path);
            onPick?.(path, nodes.get(path)?.value);
          }}
          expanded={given ?? kept}
          onExpandedChange={(paths) => {
            setKept(paths);
            onOpen?.(paths);
          }}
          className="font-mono tracking-normal"
          extra={({ id }) => {
            const { name, value, item, depth: level } = nodes.get(id)!;
            const kind = kindOf(value);
            return {
              className: "font-normal!",
              face: (
                <>
                  <span className={cn("text-(--btn-text)", level === 0 && "text-(--btn-muted)")}>{draw(name)}</span>
                  <span className="text-(--btn-muted)">: </span>
                  {item.items ? (
                    <span className="text-(--btn-muted)">{counted(value as object)}</span>
                  ) : (
                    <span
                      className={cn(
                        kind === "string"
                          ? "text-(--btn-hue-3)"
                          : kind === "number"
                            ? "text-(--btn-hue-5)"
                            : "text-(--btn-hue-2)",
                        (kind === "null" || kind === "boolean") && "italic",
                      )}
                    >
                      {draw(writeJson(value))}
                    </span>
                  )}
                  {showTypes && <span className="text-[0.85em] text-(--btn-muted)"> {kind}</span>}
                </>
              ),
            };
          }}
        />
      </div>
      {!hidePath && (
        <div className="flex min-h-10 items-center gap-1 border-t border-(--btn-line) ps-4 pe-1.5 text-[0.8125rem]">
          <span className="min-w-0 flex-1 truncate font-mono text-[0.75rem] text-(--btn-muted)">{picked || root}</span>
          <CopyButton {...looks} value={picked || root} failedLabel="Failed">
            Path
          </CopyButton>
          <CopyButton {...looks} value={written} failedLabel="Failed">
            Value
          </CopyButton>
        </div>
      )}
    </div>
  );
}
