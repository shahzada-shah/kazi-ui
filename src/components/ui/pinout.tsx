"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./parts/button-parts";
import { dress } from "./parts/dress";

/* The body of a chip is black in every theme, as it is on the board. */

export type PinKind = "power" | "ground" | "input" | "output" | "both" | "unused";
export type Pin = {
  /** What is printed beside it. */
  name: string;
  /** What it is for. */
  kind?: PinKind;
  /** What it does, in a line. */
  note?: ReactNode;
};
export type PinoutProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The pins, from number 1. */
    pins?: readonly Pin[];
    /** What stands on the chip. */
    name?: string;
    /** A chip counts down the left side and up the right. A header counts from side to side. */
    layout?: "chip" | "header";
    /** The number of the pin that is chosen at the start. */
    defaultPin?: number;
    /** Runs with the number of a pin someone pressed. */
    onPinPress?: (pin: number) => void;
    /** What the kinds are called. */
    labels?: Partial<Record<PinKind, string>>;
  };

const NONE: readonly Pin[] = [];
const words: Record<PinKind, string> = {
  power: "Power",
  ground: "Ground",
  input: "Input",
  output: "Output",
  both: "Input and output",
  unused: "Not connected",
};

/** Each kind has a shape. */
function Mark({ kind }: { kind: PinKind }) {
  return (
    <svg
      aria-hidden
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {
        {
          power: <path d="M6 1V11M1 6H11" />,
          ground: <path d="M6 1V5M1 5H11M3 8H9M5 11H7" />,
          input: <path d="M1 6H10M6.5 2.5L10 6L6.5 9.5" />,
          output: <path d="M11 6H2M5.5 2.5L2 6L5.5 9.5" />,
          both: <path d="M1 6H11M3.5 3.5L1 6L3.5 8.5M8.5 3.5L11 6L8.5 8.5" />,
          unused: <path d="M3 3L9 9M9 3L3 9" />,
        }[kind]
      }
    </svg>
  );
}

/** Power is warm and ground has none, as on most drawings of a board. */
const colors: Record<PinKind, string> = {
  power: "var(--btn-red)",
  ground: "var(--btn-muted)",
  input: "var(--btn-hue-1)",
  output: "var(--btn-hue-3)",
  both: "var(--btn-hue-2)",
  unused: "var(--btn-faint)",
};

export function Pinout({
  pins = NONE,
  name,
  layout = "chip",
  defaultPin,
  onPinPress,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PinoutProps) {
  const say = { ...words, ...labels };
  const [chosen, setChosen] = useState(defaultPin);
  const [near, setNear] = useState<number | null>(null);
  const [only, setOnly] = useState<PinKind | null>(null);
  const half = Math.ceil(pins.length / 2);
  // With an odd number of pins, the first one has nobody across.
  const rows = Array.from({ length: half }, (_, row) =>
    layout === "header" ? [row * 2 + 1, row * 2 + 2] : [row + 1, pins.length - row + (pins.length % 2)],
  );
  const shown = near ?? chosen;
  const pin = shown === undefined ? undefined : pins[shown - 1];
  const used = (Object.keys(words) as PinKind[]).filter((kind) => pins.some((each) => each.kind === kind));

  const leg = (number: number, right: boolean) => {
    const each = pins[number - 1];
    if (!each) return <span />;
    const { kind = "both" } = each;
    // What goes in on the left goes the other way on the right.
    const seen = right && kind === "input" ? "output" : right && kind === "output" ? "input" : kind;
    return (
      <button
        type="button"
        aria-pressed={chosen === number}
        aria-label={`Pin ${number}, ${each.name}, ${say[kind]}`}
        onPointerEnter={() => setNear(number)}
        onPointerLeave={() => setNear(null)}
        onFocus={() => setNear(number)}
        onBlur={() => setNear(null)}
        onClick={() => {
          setChosen(chosen === number ? undefined : number);
          onPinPress?.(number);
        }}
        className={cn(
          "group flex h-8 min-w-0 cursor-pointer items-center gap-2 transition-opacity duration-150",
          only !== null && only !== kind && "opacity-30",
          right ? "flex-row-reverse" : "",
          kind === "unused" && "text-(--btn-muted)",
          line,
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate font-medium",
            right ? "text-start" : "text-end",
            shown === number && "underline underline-offset-4",
          )}
        >
          {each.name}
        </span>
        <span style={{ color: colors[kind] }}>
          <Mark kind={seen} />
        </span>
        <span
          aria-hidden
          className={cn(
            "h-3 w-5 shrink-0 border-y transition-colors duration-150",
            right ? "rounded-e-[2px] border-e" : "rounded-s-[2px] border-s",
            shown === number || only === kind
              ? "border-(--btn-live) bg-(--btn-live)"
              : "border-(--btn-faint) bg-(--btn-soft) group-hover:bg-(--btn-soft-hover)",
          )}
        />
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-label={name ? `Pins of ${name}` : "Pins"}
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div dir="ltr" className="relative mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_8rem_minmax(0,1fr)] py-4">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 w-32 -translate-x-1/2 rounded-[min(0.5rem,var(--btn-corner))] border border-[light-dark(transparent,#4a4a50)] bg-[#2b2b2f]"
        >
          {layout === "chip" && (
            <>
              <span className="absolute top-0 left-1/2 h-2.5 w-5 -translate-x-1/2 rounded-b-full bg-[#f4f4f5] opacity-25" />
              {/* The dot that marks pin 1. */}
              <span className="absolute top-2 left-2 size-1.5 rounded-full bg-[#f4f4f5] opacity-60" />
            </>
          )}
          {name && (
            <span className="absolute inset-0 grid place-items-center text-center text-[0.8125rem] font-medium">
              <span className="max-w-18 font-mono tracking-tight text-balance text-[#f4f4f5]">{name}</span>
            </span>
          )}
        </div>
        {rows.map(([left, right], row) => (
          <div key={row} className="relative col-span-3 grid grid-cols-subgrid">
            {leg(left, false)}
            <span
              aria-hidden
              className={cn("flex items-center justify-between px-2.5 text-[#f4f4f5]", fact, "text-[0.75rem]")}
            >
              <span>{pins[left - 1] ? left : ""}</span>
              <span>{pins[right - 1] ? right : ""}</span>
            </span>
            {leg(right, true)}
          </div>
        ))}
      </div>
      {used.length > 0 && (
        <div role="group" aria-label="Kinds of pins" className="mt-5 flex flex-wrap justify-center gap-1">
          {used.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={only === kind}
              onClick={() => setOnly(only === kind ? null : kind)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-(--btn-corner) px-2.5 py-1 text-[0.8125rem] transition-colors duration-150",
                only === kind
                  ? "bg-(--btn-soft-hover) text-(--btn-text)"
                  : "text-(--btn-muted) hover:bg-(--btn-soft) hover:text-(--btn-text)",
                line,
              )}
            >
              <Mark kind={kind} />
              {say[kind]}
            </button>
          ))}
        </div>
      )}
      <p className="mt-3 min-h-10 text-center text-[0.8125rem] text-pretty text-(--btn-muted)">
        {pin ? (
          <>
            <span className="text-(--btn-text)">
              {shown} {pin.name}
            </span>
            , {say[pin.kind ?? "both"].toLowerCase()}
            {pin.note && <>. {pin.note}</>}
          </>
        ) : (
          "Point at a pin to see what it does"
        )}
      </p>
    </div>
  );
}
