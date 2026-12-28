"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { dress } from "./dress";

export type TicketField = { label: string; value: ReactNode };
export type TicketBaseProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** What it is for. */
    title?: ReactNode;
    /** A small line over the title, such as who gives it. */
    from?: ReactNode;
    /** The facts on it, such as the day and the seat. */
    fields?: readonly TicketField[];
    /** The number on the stub. */
    code?: string;
    /** What is on the stub, such as a QR Code. */
    stub?: ReactNode;
    /** It has been used. The stub is gone, and what is left turns quiet. */
    used?: boolean;
    /** What it says once it is used. */
    usedLabel?: string;
    /** The stub at the end, or at the foot for a narrow place. */
    side?: "end" | "bottom";
  };

const NONE: readonly TicketField[] = [];

/** Two half circles are cut out where it tears. */
const cut = (side: "end" | "bottom", from: "main" | "stub") => {
  const at =
    side === "end"
      ? from === "main"
        ? ["right top", "right bottom"]
        : ["left top", "left bottom"]
      : from === "main"
        ? ["left bottom", "right bottom"]
        : ["left top", "right top"];
  const holes = at.map((place) => `radial-gradient(circle 0.5rem at ${place}, #0000 98%, #000)`).join(", ");
  return { mask: holes, maskComposite: "intersect" } as React.CSSProperties;
};

export function TicketBase({
  title = "Ticket",
  from,
  fields = NONE,
  code,
  stub,
  used = false,
  usedLabel = "Used",
  side = "end",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: TicketBaseProps & {
  parts?: {
    /** On the stub, under what is there. */
    stub?: ReactNode;
    /** What goes on the stub itself. */
    stubProps?: ComponentProps<"div">;
    /** Keeps the stub while it falls. */
    keeps?: boolean;
  };
}) {
  const wide = side === "end";
  const fill = "bg-[color-mix(in_srgb,var(--btn-tone)_7%,var(--btn-panel))]";
  const round = "min(0.75rem, var(--btn-corner))";
  const { className: stubClass, style: stubStyle, ...stubProps } = parts?.stubProps ?? {};
  return (
    <div
      role="group"
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 text-start text-sm",
        !wide && "flex-col",
      )}
    >
      <div
        className={cn("min-w-0 flex-1 px-5 py-4 transition-colors duration-300", fill, used && "text-(--btn-muted)")}
        style={{
          ...cut(side, "main"),
          borderStartStartRadius: round,
          [wide ? "borderEndStartRadius" : "borderStartEndRadius"]: round,
        }}
      >
        {from && <p className="text-[0.8125rem] text-(--btn-muted)">{from}</p>}
        <p className="flex flex-wrap items-baseline gap-x-3 text-lg leading-snug font-semibold tracking-[-0.02em]">
          {title}
          {used && (
            <span role="status" className="text-[0.8125rem] font-normal tracking-normal text-(--btn-muted)">
              {usedLabel}
            </span>
          )}
        </p>
        {fields.length > 0 && (
          <dl className="mt-3 mb-0 flex flex-wrap gap-x-6 gap-y-2">
            {fields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-(--btn-muted)">{label}</dt>
                <dd className="m-0 font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {(!used || parts?.keeps) && (
        <div
          {...stubProps}
          className={cn(
            "relative flex shrink-0 items-center justify-center gap-2.5 px-5 py-4 text-center",
            fill,
            wide ? "min-w-28 flex-col" : "flex-wrap",
            stubClass,
          )}
          style={{
            ...cut(side, "stub"),
            borderEndEndRadius: round,
            [wide ? "borderStartEndRadius" : "borderEndStartRadius"]: round,
            ...stubStyle,
          }}
        >
          <span
            aria-hidden
            className={cn(
              "absolute border-dashed border-(--btn-faint)",
              wide ? "inset-y-3 start-0 border-s" : "inset-x-3 top-0 border-t",
            )}
          />
          {stub}
          {code && <span className={cn("break-all", fact)}>{code}</span>}
          {parts?.stub}
        </div>
      )}
    </div>
  );
}
