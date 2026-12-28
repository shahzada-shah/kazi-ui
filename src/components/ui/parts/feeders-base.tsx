"use client";

import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./button-parts";
import { CadFrame } from "./cad-frame";
import { dress, panel } from "./dress";
import { Sideways } from "./sideways";

export type OneLineKind =
  "grid" | "generator" | "solar" | "battery" | "transformer" | "breaker" | "bus" | "meter" | "motor" | "load";
export type OneLineNode = {
  id: string;
  kind: OneLineKind;
  /** What it is called. */
  name: string;
  /** What it is made for, such as `630 A`. */
  detail?: string;
  /** What it feeds. */
  feeds?: readonly OneLineNode[];
};
export type FeedersBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Where the power comes from, and all that hangs from it. */
    source?: OneLineNode;
    /** The breakers that are open. Nothing under them has power. */
    open?: readonly string[];
    /** What it is, for screen readers. */
    label?: string;
    /** Runs with the id of a breaker someone pressed. */
    onBreakerPress?: (id: string) => void;
    /** Lets people zoom, and drag it around. */
    zooms?: boolean;
    /** How tall the frame is that it zooms in, in pixels. */
    height?: number;
    /** What it says without a source. */
    empty?: ReactNode;
  };

const NONE: readonly string[] = [];
const kinds: Record<OneLineKind, string> = {
  grid: "grid",
  generator: "generator",
  solar: "solar",
  battery: "battery",
  transformer: "transformer",
  breaker: "breaker",
  bus: "busbar",
  meter: "meter",
  motor: "motor",
  load: "load",
};

function Sign({ kind, open }: { kind: OneLineKind; open: boolean }) {
  const letter = (text: string) => (
    <>
      <circle cx="16" cy="16" r="13" />
      <text x="16" y="20.5" textAnchor="middle" fontSize="12.5" fontWeight="500" fill="currentColor" stroke="none">
        {text}
      </text>
    </>
  );
  return (
    <svg
      aria-hidden
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block"
    >
      {
        {
          grid: <path d="M3 3H29V29H3ZM3 16H29M16 3V29M3 3L29 29M29 3L3 29" strokeWidth="1" />,
          generator: letter("G"),
          motor: letter("M"),
          meter: letter("Wh"),
          solar: <path d="M3 7H29V25H3ZM3 16H29M11.7 7V25M20.3 7V25" />,
          battery: <path d="M16 0V12M5 12H27M10.5 18H21.5M16 18V32" />,
          transformer: (
            <>
              <circle cx="16" cy="11" r="8.5" />
              <circle cx="16" cy="21" r="8.5" />
            </>
          ),
          breaker: open ? (
            <path d="M16 0V6M16 26V32M16 26L6 9M13 3L19 9M19 3L13 9" />
          ) : (
            <path d="M16 0V6M16 26V32M16 26V6M13 3L19 9M19 3L13 9" />
          ),
          load: <path d="M16 0V20M9 18L16 28L23 18Z" />,
          bus: null,
        }[kind]
      }
    </svg>
  );
}

/** Every load under a place, by name. */
export const loadsUnder = (node: OneLineNode): string[] =>
  node.feeds?.length
    ? node.feeds.flatMap(loadsUnder)
    : node.kind === "breaker" || node.kind === "bus"
      ? []
      : [node.name];

const Drop = ({ live, tall = "h-4" }: { live: boolean; tall?: string }) => (
  <span
    aria-hidden
    className={cn(
      "mx-auto block transition-colors duration-150",
      tall,
      live ? "kazi-run-down w-0.5 bg-(--btn-live)" : "w-0 border-s border-dashed border-(--btn-faint)",
    )}
  />
);

export function FeedersBase({
  source,
  open = NONE,
  label = "One-line diagram",
  onBreakerPress,
  zooms = false,
  height = 460,
  empty = "No source",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  wrap = (_, button) => button,
  under,
  foot,
  ...props
}: FeedersBaseProps & {
  /** Puts something around the button of a breaker. */
  wrap?: (node: OneLineNode, button: ReactElement) => ReactNode;
  /** Under the name of a breaker. */
  under?: (node: OneLineNode) => ReactNode;
  foot?: ReactNode;
}) {
  // What is side by side is joined by a line, from the middle of the first to the middle of the last. A busbar does that by itself.
  const place = (node: OneLineNode, fed: boolean, join?: readonly [first: boolean, last: boolean]): ReactNode => {
    const isOpen = node.kind === "breaker" && open.includes(node.id);
    const live = fed && !isOpen;
    const feeds = node.feeds ?? [];
    const spoken = `${node.name}, ${[kinds[node.kind], node.detail, node.kind === "breaker" && (isOpen ? "open" : "closed"), live ? "has power" : "no power"].filter(Boolean).join(", ")}`;
    const words = (
      <div
        className={cn(
          "text-[0.8125rem] leading-tight",
          node.kind === "bus" ? "flex items-baseline justify-center gap-2 pt-1.5" : "py-1 text-center",
          !live && "text-(--btn-muted)",
        )}
      >
        <span aria-hidden className="block font-medium">
          {node.name}
        </span>
        {node.detail && (
          <span aria-hidden className={cn("mt-0.5 block text-(--btn-muted)", fact, "text-[0.75rem]")}>
            {node.detail}
          </span>
        )}
        {under?.(node)}
      </div>
    );
    const sign = <Sign kind={node.kind} open={isOpen} />;
    const tone = live ? "text-(--btn-live)" : "text-(--btn-muted)";
    return (
      <li key={node.id} className="relative flex min-w-24 flex-1 flex-col">
        {join && (
          <span
            aria-hidden
            className={cn(
              "absolute top-0 h-0",
              fed ? "border-t-2 border-(--btn-live)" : "border-t border-dashed border-(--btn-faint)",
              join[0] ? "start-1/2 end-0" : join[1] ? "start-0 end-1/2" : "inset-x-0",
            )}
          />
        )}
        {node !== source && <Drop live={fed} />}
        {node.kind === "bus" ? (
          <>
            <span className="sr-only">{spoken}</span>
            <span
              aria-hidden
              className={cn(
                "mx-2 block h-1 transition-colors duration-150",
                live ? "kazi-run bg-(--btn-live)" : "bg-(--btn-faint)",
              )}
            />
            {words}
          </>
        ) : (
          <>
            {node.kind === "breaker" && onBreakerPress ? (
              wrap(
                node,
                <button
                  type="button"
                  aria-label={spoken}
                  onClick={() => onBreakerPress(node.id)}
                  className={cn(
                    "mx-auto block cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] transition-colors duration-150 hover:bg-(--btn-soft)",
                    tone,
                    line,
                  )}
                >
                  {sign}
                </button>,
              )
            ) : (
              <>
                <span className="sr-only">{spoken}</span>
                <span className={cn("mx-auto transition-colors duration-150", tone)}>{sign}</span>
              </>
            )}
            {words}
          </>
        )}
        {feeds.length > 0 && (
          <>
            {node.kind !== "bus" && <Drop live={live} tall="min-h-3 flex-1" />}
            <ul role="list" className="relative m-0 flex list-none p-0">
              {feeds.map((each, index) =>
                place(
                  each,
                  live,
                  node.kind === "bus" || feeds.length === 1 ? undefined : [index === 0, index === feeds.length - 1],
                ),
              )}
            </ul>
          </>
        )}
      </li>
    );
  };
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      {source ? (
        <>
          {zooms ? (
            <CadFrame
              {...{ label, height, motion }}
              html={
                <ul role="list" className="m-0 flex w-max min-w-full list-none p-5">
                  {place(source, true)}
                </ul>
              }
            />
          ) : (
            // It scrolls sideways where there is no room, also with the arrow keys.
            <Sideways label={label}>
              <ul role="list" className="m-0 flex w-max min-w-full list-none p-5">
                {place(source, true)}
              </ul>
            </Sideways>
          )}
          {foot}
        </>
      ) : (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      )}
    </div>
  );
}
