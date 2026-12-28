"use client";

import { onScreen } from "@/lib/on-screen";
import {
  Fragment,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { hueOf, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { layOut } from "./graph-layout";
import { StateMark, type RunState } from "./state-mark";
import { ToggleGroupBase } from "./toggle-group-base";

export type WorkflowNode = {
  id: string;
  label: string;
  /** What kind of step it is, such as `Tool`. */
  kind?: string;
  /** Where it stands. */
  state?: RunState;
};
export type WorkflowEdge = {
  from: string;
  to: string;
  /** When it goes this way, such as `Yes`. */
  label?: string;
};

export type GraphBaseProps<Node extends WorkflowNode = WorkflowNode> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The steps. */
    nodes?: readonly Node[];
    /** What leads to what. */
    edges?: readonly WorkflowEdge[];
    /** Which way it goes. Down fits a phone. */
    direction?: "right" | "down";
    /** The step that is picked, when you keep it yourself. */
    selected?: string | null;
    /** Runs when a step is picked. */
    onSelectedChange?: (id: string | null) => void;
    /** Shows the drawing or the list at the start. */
    defaultView?: "graph" | "outline";
    /** What it is about, for screen readers. */
    label?: string;
    /** How high it may be. The rest scrolls. */
    maxHeight?: string;
  };

const WIDE = 156;
const HIGH = 72;
const EDGE = 24;

export function GraphBase<Node extends WorkflowNode = WorkflowNode>({
  nodes = [],
  edges = [],
  direction = "right",
  selected,
  onSelectedChange,
  defaultView = "graph",
  label = "Workflow",
  maxHeight = "28rem",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  scale = 1,
  tools,
  under,
  faded,
  box,
  onPull,
  ...props
}: GraphBaseProps<Node> & {
  scale?: number;
  /** Stands beside the switch, while the drawing shows. */
  tools?: ReactNode;
  /** Stands under it all. */
  under?: (picked: Node | undefined) => ReactNode;
  /** Steps that are not on the way that is chosen. */
  faded?: (id: string) => boolean;
  box?: RefObject<HTMLDivElement | null>;
  /** The drawing can be pulled around. */
  onPull?: ComponentProps<"div">["onPointerDown"];
}) {
  const looks = { accent, theme, motion, corners };
  const base = useId();
  const down = direction === "down";
  const inside = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(defaultView);
  const [picked, setPicked] = useKept<string | null>(selected, null, onSelectedChange);
  const [near, setNear] = useState<string>();
  const { spots, lines, steps, width, height } = useMemo(
    () => layOut(nodes, edges, { wide: WIDE, high: HIGH, along: down ? 48 : 56, across: down ? 20 : 24, down }),
    [nodes, edges, down],
  );
  const order = steps.flat();
  const stop = [near, picked ?? undefined].find((id) => id !== undefined && order.includes(id)) ?? order[0];
  const byId = (id: string) => nodes.find((node) => node.id === id)!;
  const nextOf = (id: string) => edges.filter(({ from, to }) => from === id && nodes.some((node) => node.id === to));

  /** Along the lines to what comes next or before, and across to what stands beside it. */
  function keys(event: KeyboardEvent<HTMLElement>) {
    const id = (event.target as HTMLElement).dataset.node;
    if (id === undefined) return;
    const row = steps.find((each) => each.includes(id))!;
    const [ahead, before, more, less] = down
      ? ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"]
      : ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
    const to = {
      [ahead]: nextOf(id)[0]?.to,
      [before]: edges.find((edge) => edge.to === id)?.from,
      [more]: row[row.indexOf(id) + 1],
      [less]: row[row.indexOf(id) - 1],
      Home: order[0],
      End: order[order.length - 1],
    }[event.key];
    if (/^(Arrow|Home|End)/.test(event.key)) event.preventDefault();
    if (to !== undefined) inside.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(to)}"]`)?.focus();
  }
  const inWords = ({ id, label: name, kind, state }: Node) => {
    const next = nextOf(id);
    return [
      name,
      kind,
      state && { done: "Done", current: "Now", waiting: "Waiting", failed: "Failed" }[state],
      next.length
        ? `Leads to ${next.map((edge) => `${byId(edge.to).label}${edge.label ? ` (${edge.label})` : ""}`).join(", ")}`
        : "The end",
    ]
      .filter(Boolean)
      .join(". ");
  };
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, panel, "flex w-full min-w-0 flex-col overflow-clip text-start text-sm")}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-end gap-2 border-b border-(--btn-line) p-2 ps-4">
        <h3 className="min-w-32 flex-1 truncate font-medium">{label}</h3>
        {view === "graph" && tools}
        <ToggleGroupBase
          {...looks}
          size="small"
          label="View"
          items={[
            { value: "graph", label: "Graph" },
            { value: "outline", label: "List" },
          ]}
          value={view}
          onValueChange={(next) => next && setView(next as "graph" | "outline")}
        />
      </div>
      {nodes.length === 0 ? (
        <p className="px-4 py-10 text-center text-(--btn-muted)">There are no steps yet</p>
      ) : view === "graph" ? (
        <div
          ref={box}
          onPointerDown={onPull}
          className={cn(
            "min-h-0 overflow-auto [contain:inline-size] [scrollbar-width:thin]",
            onPull && "cursor-grab active:cursor-grabbing",
          )}
          style={{ maxHeight }}
        >
          {/* The drawing goes left to right in every language, so its keys do too. */}
          <div
            dir="ltr"
            className="mx-auto"
            style={{ width: (width + EDGE * 2) * scale, height: (height + EDGE * 2) * scale }}
          >
            <div
              ref={inside}
              onKeyDown={keys}
              className="relative origin-top-left"
              style={{
                width: width + EDGE * 2,
                height: height + EDGE * 2,
                transform: scale === 1 ? undefined : `scale(${scale})`,
              }}
            >
              <svg
                aria-hidden
                width={width + EDGE * 2}
                height={height + EDGE * 2}
                className="absolute inset-0 overflow-visible"
                fill="none"
              >
                <defs>
                  <marker
                    id={`${base}-tip`}
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="8"
                    markerHeight="8"
                    orient="auto-start-reverse"
                  >
                    <path
                      d="M1.5 1 7 4 1.5 7"
                      stroke="var(--btn-muted)"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </marker>
                </defs>
                <g transform={`translate(${EDGE} ${EDGE})`}>
                  {lines.map(({ edge, path, back }) => (
                    <Fragment key={`${edge.from} ${edge.to} ${edge.label ?? ""}`}>
                      <path
                        d={path}
                        stroke="var(--btn-faint)"
                        strokeWidth="1.25"
                        strokeDasharray={back ? "4 4" : undefined}
                        markerEnd={`url(#${base}-tip)`}
                        className="transition-opacity duration-200"
                        opacity={faded?.(edge.from) || faded?.(edge.to) ? 0.3 : 1}
                      />
                      {byId(edge.to)?.state === "current" && (
                        <path d={path} strokeWidth="3" className="kazi-flow stroke-(--btn-live)" />
                      )}
                    </Fragment>
                  ))}
                </g>
              </svg>
              {lines.map(
                ({ edge, word }) =>
                  edge.label && (
                    <span
                      key={`${edge.from} ${edge.to} ${edge.label}`}
                      aria-hidden
                      className={cn(
                        "absolute -translate-x-1/2 -translate-y-1/2 bg-(--btn-panel) px-1 text-[0.75rem] whitespace-nowrap text-(--btn-muted) transition-opacity duration-200",
                        (faded?.(edge.from) || faded?.(edge.to)) && "opacity-40",
                      )}
                      style={{ left: word.x + EDGE, top: word.y + EDGE }}
                    >
                      {edge.label}
                    </span>
                  ),
              )}
              {order.map((id) => {
                const node = byId(id);
                const on = id === picked;
                const { x, y } = spots.get(id)!;
                return (
                  <button
                    key={id}
                    type="button"
                    data-node={id}
                    aria-pressed={on}
                    aria-label={inWords(node)}
                    tabIndex={id === stop ? 0 : -1}
                    onFocus={() => setNear(id)}
                    onClick={() => setPicked(on ? null : id)}
                    className={cn(
                      "absolute flex cursor-pointer items-center gap-2.5 rounded-[min(0.75rem,var(--btn-corner))] border bg-(--btn-float) px-3 text-start transition-[background-color,border-color,opacity] duration-150 hover:bg-(--btn-soft)",
                      on ? "border-(--btn-live)" : "border-(--btn-line)",
                      faded?.(id) && "opacity-40",
                      lineInside,
                    )}
                    style={{ left: x + EDGE, top: y + EDGE, width: WIDE, height: HIGH }}
                  >
                    {node.state && <StateMark state={node.state} />}
                    <span className="grid min-w-0">
                      <span className="line-clamp-2 leading-[1.125rem] font-medium">{node.label}</span>
                      {node.kind && (
                        <span className="truncate font-mono text-[0.75rem]" style={{ color: hueOf(node.kind) }}>
                          {node.kind}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <ol
          ref={onScreen}
          className="kazi-list m-0 min-h-0 list-none overflow-y-auto p-1.5 [scrollbar-width:thin]"
          style={{ maxHeight }}
        >
          {order.map((id, index) => {
            const node = byId(id);
            const next = nextOf(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={id === picked}
                  onClick={() => setPicked(id === picked ? null : id)}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 rounded-[min(0.625rem,var(--btn-corner))] px-2.5 py-2 text-start transition-[background-color,opacity] duration-150 hover:bg-(--btn-soft)",
                    id === picked && "bg-(--btn-soft)",
                    faded?.(id) && "opacity-50",
                    lineInside,
                  )}
                >
                  <span className="w-5 shrink-0 text-end font-mono text-[0.75rem] leading-5 text-(--btn-muted) tabular-nums">
                    {index + 1}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span>
                      <span className="font-medium">{node.label}</span>
                      {node.kind && (
                        <span className="ms-2 font-mono text-[0.75rem] text-(--btn-muted)">{node.kind}</span>
                      )}
                    </span>
                    <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">
                      {next.length
                        ? `Then ${next.map((edge) => `${byId(edge.to).label}${edge.label ? `, when ${edge.label.toLowerCase()}` : ""}`).join(". Or ")}`
                        : "The end"}
                    </span>
                  </span>
                  {node.state && <StateMark state={node.state} className="mt-0.5" />}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {under?.(nodes.find(({ id }) => id === picked))}
    </div>
  );
}
