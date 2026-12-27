"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { fact, lineInside, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { ChevronDownIcon } from "./signs";
import { StateMark, type RunState } from "./state-mark";
import { dress, panel } from "./dress";

export type ToolStatus = "running" | "done" | "failed" | "waiting";

export type ToolBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The name of the tool. */
    name?: string;
    /** What it is used for this time, in a few words. */
    detail?: ReactNode;
    /** How it goes. */
    status?: ToolStatus;
    /** Says the status, for another language. */
    statusLabel?: string;
    /** What went in. Text, or anything that can be written as JSON. */
    input?: unknown;
    /** What came out. */
    output?: unknown;
    /** Whether both show, when you keep it yourself. */
    open?: boolean;
    /** Whether they show at the start. */
    defaultOpen?: boolean;
    /** Called when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
  };

const marks: Record<ToolStatus, RunState> = { running: "current", done: "done", failed: "failed", waiting: "waiting" };
const words: Record<ToolStatus, string> = { running: "Running", done: "Done", failed: "Failed", waiting: "Waiting" };
const write = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value, null, 2));

export function ToolBase({
  name = "tool",
  detail,
  status = "done",
  statusLabel,
  input,
  output,
  open,
  defaultOpen = false,
  onOpenChange,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  inside,
  ...props
}: ToolBaseProps & {
  /** Stands at the end of the row. */
  tools?: ReactNode;
  /** Shows after what went in and came out. */
  inside?: ReactNode;
}) {
  const id = useId();
  const still = useStill(motion);
  const [shows, setShows] = useKept(open, defaultOpen, onOpenChange);
  const blocks = [
    ["Input", input],
    ["Output", output],
  ].filter(([, value]) => value !== undefined) as [string, unknown][];
  const more = blocks.length > 0 || Boolean(inside);
  const says = statusLabel ?? words[status];
  const row = (
    <>
      <StateMark state={marks[status]} labels={{ [marks[status]]: "" }} />
      <code className="shrink-0 font-mono text-[0.8125rem] font-medium">{name}</code>
      {detail && <span className="min-w-0 truncate text-(--btn-muted)">{detail}</span>}
      <span
        role="status"
        className={cn(
          "ms-auto shrink-0 ps-2 text-[0.75rem]",
          status === "failed" ? "text-(--btn-red)" : "text-(--btn-muted)",
        )}
      >
        {says}
      </span>
      {more && (
        <ChevronDownIcon
          size={14}
          className={cn(
            "shrink-0 text-(--btn-muted)",
            !still && "transition-transform duration-200",
            shows && "rotate-180",
          )}
        />
      )}
    </>
  );
  const shape = "flex h-10 min-w-0 flex-1 items-center gap-2 px-3 text-start";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 overflow-clip text-start text-sm",
        panel,
        "rounded-[min(0.75rem,var(--btn-corner))]",
      )}
    >
      <div className="flex min-w-0 items-center">
        {more ? (
          <button
            type="button"
            aria-expanded={shows}
            aria-controls={id}
            onClick={() => setShows(!shows)}
            className={cn(shape, "cursor-pointer rounded-[inherit]", lineInside)}
          >
            {row}
          </button>
        ) : (
          <div className={shape}>{row}</div>
        )}
        {tools && <span className="flex shrink-0 items-center pe-1.5">{tools}</span>}
      </div>
      {more && (
        <Reveal open={shows} still={still} id={id}>
          <div className="grid gap-3 border-t border-(--btn-line) p-3">
            {blocks.map(([title, value]) => (
              <div key={title} className="min-w-0">
                <p className="mb-1 text-[0.75rem] font-medium text-(--btn-muted)">{title}</p>
                <pre
                  tabIndex={0}
                  role="region"
                  aria-label={`${title} of ${name}`}
                  className={cn(
                    "max-h-48 overflow-auto rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-well) px-3 py-2 leading-relaxed whitespace-pre-wrap wrap-anywhere [scrollbar-width:thin]",
                    fact,
                    "text-[0.75rem]",
                    lineInside,
                  )}
                >
                  {write(value)}
                </pre>
              </div>
            ))}
            {inside}
          </div>
        </Reveal>
      )}
    </div>
  );
}
