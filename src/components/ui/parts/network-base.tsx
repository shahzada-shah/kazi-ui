"use client";

import { Fragment, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./button-parts";
import { dress, panel } from "./dress";

export type LinkState = "live" | "standby" | "idle" | "down" | "unknown";
export type NetworkNode = {
  id: string;
  /** What it is called. */
  name: string;
  /** A quieter line under it, such as its address. */
  detail?: string;
  icon?: ReactNode;
  /** It does not answer. */
  down?: boolean;
};
export type NetworkZone = {
  id: string;
  /** What the zone is called, such as `Control`. */
  name: string;
  nodes: readonly NetworkNode[];
};
export type NetworkLink = {
  from: string;
  to: string;
  /** Whether it carries anything. */
  state?: LinkState;
  /** What it is, such as `Fiber`. A screen reader hears it too. */
  label?: string;
};
export type NetworkBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The zones, from the top. */
    zones?: readonly NetworkZone[];
    /** What is connected to what. */
    links?: readonly NetworkLink[];
    /** What it is, for screen readers. */
    label?: string;
    /** Runs with the id of the one that is picked, or null. */
    onPick?: (id: string | null) => void;
    /** Leaves out what the kinds of line mean. */
    hideLegend?: boolean;
    /** What the states of a link are called. */
    words?: Partial<Record<LinkState, string>>;
    /** What it says without zones. */
    empty?: ReactNode;
  };

const said: Record<LinkState, string> = {
  live: "Live",
  standby: "Standby",
  idle: "Idle",
  down: "Down",
  unknown: "No data",
};
/** Each state has a line of its own, so nobody needs the color. */
const strokes: Record<LinkState, { className: string; width: number; dash?: string }> = {
  live: { className: "stroke-(--btn-live)", width: 1.75 },
  standby: { className: "stroke-(--btn-live)", width: 1.25, dash: "7 4" },
  idle: { className: "stroke-(--btn-faint)", width: 1.25 },
  down: { className: "stroke-(--btn-red)", width: 1.75, dash: "2 4" },
  unknown: { className: "stroke-(--btn-faint)", width: 1.25, dash: "1.5 5" },
};
const NONE: readonly NetworkZone[] = [];
const ALONE: readonly NetworkLink[] = [];

/** How high a zone is, and the room over and under its boxes. */
const HIGH = 116;
const BOX = 52;
const TOP = 40;

export function NetworkBase({
  zones = NONE,
  links = ALONE,
  label = "Network",
  onPick,
  hideLegend = false,
  words,
  empty = "Nothing connected",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  lit,
  foot,
  ...props
}: NetworkBaseProps & {
  /** Shows these and the links between them, and dims the rest. */
  lit?: readonly string[];
  /** Under the map. */
  foot?: ReactNode;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const names = { ...said, ...words };
  const spots = new Map(
    zones.flatMap(({ nodes }, row) =>
      nodes.map((node, index) => [node.id, { node, x: ((index + 0.5) / nodes.length) * 100, row }] as const),
    ),
  );
  const known = links.filter(({ from, to }) => spots.has(from) && spots.has(to));
  const near = new Set(
    picked
      ? [picked, ...known.flatMap(({ from, to }) => (from === picked ? [to] : to === picked ? [from] : []))]
      : (lit ?? []),
  );
  const isLit = ({ from, to }: NetworkLink) => {
    if (picked) return from === picked || to === picked;
    if (!lit?.length) return true;
    return lit.some((id, index) => (id === from && lit[index + 1] === to) || (id === to && lit[index + 1] === from));
  };
  const path = ({ from, to }: NetworkLink, index: number) => {
    const [a, b] = [spots.get(from)!, spots.get(to)!].sort((one, two) => one.row - two.row);
    const start = a.row * HIGH + TOP + BOX;
    // Links that turn at the same height would lie on each other.
    const turn = start + 7 + (index % 3) * 4;
    if (a.row === b.row) return `M${a.x} ${start}V${turn}H${b.x}V${start}`;
    return `M${a.x} ${start}V${turn}H${b.x}V${b.row * HIGH + TOP}`;
  };
  const used = [...new Set(known.map(({ state = "live" }) => state))];
  const across = Math.max(1, ...zones.map(({ nodes }) => nodes.length));
  const pick = (id: string) => {
    const next = picked === id ? null : id;
    setPicked(next);
    onPick?.(next);
  };
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, panel, "w-full min-w-0 text-start text-sm")}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key === "Escape" && picked) pick(picked);
      }}
    >
      {zones.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="relative" style={{ minWidth: across * 112, height: zones.length * HIGH }}>
            {zones.map(({ id }, row) => (
              <span
                key={id}
                aria-hidden
                className={cn("absolute inset-x-0", row > 0 && "border-t border-dashed border-(--btn-line)")}
                style={{ top: row * HIGH, height: HIGH }}
              />
            ))}
            <svg
              aria-hidden
              viewBox={`0 0 100 ${zones.length * HIGH}`}
              preserveAspectRatio="none"
              fill="none"
              className="absolute inset-0 size-full rtl:-scale-x-100"
            >
              {known.map((link, index) => {
                const { className: tone, width, dash } = strokes[link.state ?? "live"];
                return (
                  <Fragment key={index}>
                    <path
                      d={path(link, index)}
                      strokeWidth={width}
                      strokeDasharray={dash}
                      vectorEffect="non-scaling-stroke"
                      className={cn(
                        tone,
                        "transition-opacity duration-200 motion-reduce:transition-none",
                        !isLit(link) && "opacity-15",
                      )}
                    />
                    {(link.state ?? "live") === "live" && isLit(link) && (
                      <path
                        d={path(link, index)}
                        strokeWidth="3"
                        vectorEffect="non-scaling-stroke"
                        className="kazi-flow stroke-(--btn-panel)"
                      />
                    )}
                  </Fragment>
                );
              })}
            </svg>
            {zones.map((zone, row) => (
              <section key={zone.id} aria-label={zone.name}>
                <h4
                  className="absolute start-4 text-[0.8125rem] leading-none text-(--btn-muted)"
                  style={{ top: row * HIGH + 14 }}
                >
                  <span className="bg-(--btn-panel) pe-2">{zone.name}</span>
                </h4>
                {zone.nodes.map((node) => {
                  const mine = known.filter(({ from, to }) => from === node.id || to === node.id);
                  const talk = mine
                    .map(({ from, to, state = "live", label: kind }) => {
                      const other = spots.get(from === node.id ? to : from)!.node.name;
                      return `${other}, ${kind ? `${kind}, ` : ""}${names[state].toLowerCase()}`;
                    })
                    .join("; ");
                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={picked === node.id}
                      onClick={() => pick(node.id)}
                      className={cn(
                        "absolute flex w-[calc(100%/var(--of)-0.75rem)] max-w-40 -translate-x-1/2 cursor-default items-center gap-2 border bg-(--btn-panel) px-2.5 text-start rtl:translate-x-1/2",
                        "rounded-[min(0.5rem,var(--btn-corner))] transition-[border-color,opacity] duration-200 motion-reduce:transition-none",
                        node.down
                          ? "border-dashed border-(--btn-red)"
                          : near.has(node.id)
                            ? "border-(--btn-live)"
                            : "border-(--btn-line) hover:border-(--btn-faint)",
                        lineInside,
                      )}
                      style={
                        {
                          "--of": zone.nodes.length,
                          top: row * HIGH + TOP,
                          height: BOX,
                          insetInlineStart: `${spots.get(node.id)!.x}%`,
                        } as React.CSSProperties
                      }
                    >
                      {node.icon && (
                        <span aria-hidden className="shrink-0 text-(--btn-muted) [&_svg]:size-4">
                          {node.icon}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate leading-tight font-medium">{node.name}</span>
                        {(node.detail || node.down) && (
                          <span
                            className={cn(
                              "block truncate text-xs leading-tight",
                              node.down ? "text-(--btn-red)" : "text-(--btn-muted)",
                            )}
                          >
                            {node.down ? "No answer" : node.detail}
                          </span>
                        )}
                        <span className="sr-only">. {mine.length ? `Connected to ${talk}` : "Not connected"}</span>
                      </span>
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
        </div>
      )}
      {(foot || (!hideLegend && used.length > 0)) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-(--btn-line) px-4 py-3 text-[0.8125rem] text-(--btn-muted)">
          {!hideLegend &&
            (Object.keys(said) as LinkState[])
              .filter((state) => used.includes(state))
              .map((state) => (
                <span key={state} className="flex items-center gap-2">
                  <svg aria-hidden width="24" height="4" viewBox="0 0 24 4">
                    <path
                      d="M0 2H24"
                      strokeWidth={strokes[state].width}
                      strokeDasharray={strokes[state].dash}
                      className={strokes[state].className}
                    />
                  </svg>
                  {names[state]}
                </span>
              ))}
          {foot}
        </div>
      )}
    </div>
  );
}
