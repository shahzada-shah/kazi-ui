"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { SOFT, useStill } from "./parts/button-parts";
import { dress, panel } from "./parts/dress";
import { join } from "./parts/field-parts";

export type SkeletonProps = ComponentProps<"div"> &
  Look & {
    /** What is on its way. A block takes its size from your classes. */
    shape?: "text" | "avatar" | "card" | "list" | "table" | "block";
    /** How many lines of text, or rows of a list or a table. */
    rows?: number;
    /** How many columns a table has. */
    columns?: number;
    /** False once it is there. The children then take its place. */
    loading?: boolean;
    /** What a screen reader says while it loads. */
    label?: string;
    /** What it stands for. */
    children?: ReactNode;
  };

const Bar = ({ className }: { className?: string }) => (
  <span className={cn("block h-2.5 rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-soft-hover)", className)} />
);
const widths = ["w-full", "w-11/12", "w-full", "w-4/5", "w-10/12"];
const times = (count: number) => Array.from({ length: Math.max(1, Math.round(count)) }, (_, index) => index);

const Lines = ({ rows }: { rows: number }) => (
  <span className="grid gap-3 py-1">
    {times(rows).map((row) => (
      <Bar key={row} className={rows > 1 && row === rows - 1 ? "w-3/5" : widths[row % widths.length]} />
    ))}
  </span>
);
const Round = ({ className }: { className?: string }) => (
  <span className={cn("block size-10 shrink-0 rounded-(--btn-corner) bg-(--btn-soft-hover)", className)} />
);

function Shape({
  shape,
  rows,
  columns,
}: {
  shape: NonNullable<SkeletonProps["shape"]>;
  rows?: number;
  columns: number;
}) {
  if (shape === "avatar") return <Round />;
  if (shape === "block")
    return <span className="block size-full min-h-10 rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft-hover)" />;
  if (shape === "card")
    return (
      <span className={cn("block p-1", panel)}>
        <span className="block h-32 rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft)" />
        <span className="block p-4">
          <Lines rows={rows ?? 3} />
        </span>
      </span>
    );
  if (shape === "list")
    return (
      <span className="grid gap-4">
        {times(rows ?? 3).map((row) => (
          <span key={row} className="flex items-center gap-3">
            <Round className="size-9" />
            <span className="grid flex-1 gap-2.5">
              <Bar className={row % 2 ? "w-2/5" : "w-1/2"} />
              <Bar className={cn("h-2 bg-(--btn-soft)", row % 2 ? "w-4/5" : "w-3/5")} />
            </span>
          </span>
        ))}
      </span>
    );
  if (shape === "table")
    return (
      <span className={cn("block overflow-clip", panel)}>
        {times((rows ?? 4) + 1).map((row) => (
          <span
            key={row}
            className={cn("grid gap-6 px-4 py-4", row > 0 && "border-t border-(--btn-line)")}
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {times(columns).map((column) => (
              <Bar
                key={column}
                className={row === 0 ? "h-2 w-1/3 bg-(--btn-soft)" : ["w-4/5", "w-1/2", "w-2/3"][(row + column) % 3]}
              />
            ))}
          </span>
        ))}
      </span>
    );
  return <Lines rows={rows ?? 3} />;
}

export function Skeleton({
  shape = "text",
  rows,
  columns = 3,
  loading = true,
  label = "Loading",
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: SkeletonProps) {
  const still = useStill(motion);
  const root = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  // What was there fades out over what came, for a moment.
  const [was, setWas] = useState(loading);
  const [leaving, setLeaving] = useState(false);
  if (was !== loading) {
    setWas(loading);
    setLeaving(was && !still);
  }
  useLayoutEffect(() => {
    const [box, old] = [root.current, ghost.current];
    if (!leaving || !box || !old) return;
    const [from, to] = [old.offsetHeight, box.offsetHeight];
    const moves = [...box.children]
      .filter((each) => each !== old)
      .map((each) => each.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: SOFT }));
    if (from && to && from !== to)
      moves.push(
        box.animate(
          [
            { height: `${from}px`, overflow: "clip" },
            { height: `${to}px`, overflow: "clip" },
          ],
          { duration: 300, easing: SOFT },
        ),
      );
    const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" });
    fade.finished.then(
      () => setLeaving(false),
      () => {},
    );
    return () => [fade, ...moves].forEach((each) => each.cancel());
  }, [leaving]);
  return (
    <div
      {...props}
      ref={join(root, ref)}
      {...dress(
        { accent, theme, motion, corners, className, style },
        shape === "avatar" ? "w-fit" : "w-full",
        leaving && "relative",
      )}
      aria-busy={loading}
    >
      {/* It is always there, so that a change in it is read out. */}
      <span role="status" className="sr-only">
        {loading ? label : ""}
      </span>
      {(loading || leaving) && (
        <span
          ref={ghost}
          aria-hidden
          className={cn(
            "block",
            !loading && "pointer-events-none absolute inset-x-0 top-0",
            shape === "block" && "size-full",
            !still && "animate-pulse [animation-duration:2.2s] motion-reduce:animate-none",
          )}
        >
          <Shape shape={shape} rows={rows} columns={columns} />
        </span>
      )}
      {!loading && children}
    </div>
  );
}
