"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line, lineInside } from "./button-parts";
import { dress } from "./dress";
import { usePlotCursor } from "./plot-cursor";
import { writeQuantity } from "./quantity";
import { MinusIcon, PlusIcon } from "./signs";

export type ScopeChannel = {
  id: string;
  /** What is measured. */
  name: string;
  /** What it is at a moment, in seconds. */
  signal?: (seconds: number) => number;
  /** Or what was measured, in even steps across the screen. */
  samples?: readonly number[];
  /** How much one division stands for. */
  perDivision?: number;
  /** How many divisions its zero is above the middle. */
  offset?: number;
  /** What it is counted in. */
  unit?: string;
};
export type ScopeBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What is on the screen. More than three are hard to tell apart. */
    channels?: readonly ScopeChannel[];
    /** How long one division lasts, in seconds. */
    timePerDivision?: number;
    /** Buttons for the time and the height of a division, as on the real thing. */
    controls?: boolean;
    /** How many divisions it is wide. */
    columns?: number;
    /** How many divisions it is high. */
    rows?: number;
    /** How high the screen is, in pixels. */
    height?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** What it says without channels. */
    empty?: ReactNode;
  };

const NONE: readonly ScopeChannel[] = [];
/** The next step up or down in 1, 2, 5, 10. */
function stepped(value: number, up: boolean) {
  const steps = [1, 2, 5, 10, 20, 50, 100];
  const power = Math.floor(Math.log10(value) + 1e-9) - 1;
  const own = Number((value / 10 ** power).toPrecision(6));
  const next = up ? steps.find((each) => each > own * 1.001) : steps.filter((each) => each < own * 0.999).pop();
  return Number(`${next ?? (up ? 200 : 0.5)}e${power}`);
}
const STEPS = 480;
/** Lines are told apart by how they are drawn as well, so nobody depends on the color. */
const strokes = [
  { dash: undefined, width: 1.75, tone: "stroke-(--btn-hue-1)" },
  { dash: "5 3.5", width: 1.5, tone: "stroke-(--btn-hue-5)" },
  { dash: "1 3.5", width: 2, tone: "stroke-(--btn-hue-3)" },
];

/** What a channel is at a moment. Between two samples it goes in a line. */
export function channelAt({ signal, samples }: ScopeChannel, at: number, part: number) {
  if (signal) return signal(at);
  // Nothing was measured past the end.
  if (!samples?.length || part > 1.0001) return null;
  const spot = Math.max(0, Math.min(1, part)) * (samples.length - 1);
  const before = Math.floor(spot);
  const [a, b] = [samples[before], samples[Math.min(samples.length - 1, before + 1)]];
  return a + (b - a) * (spot - before);
}

export function ScopeBase({
  channels = NONE,
  timePerDivision: time = 0.001,
  controls = false,
  columns = 10,
  rows = 8,
  height = 240,
  label = "Oscilloscope",
  empty = "No signal",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  from: begins = () => 0,
  over,
  foot,
  ...props
}: ScopeBaseProps & {
  /** The moment at the left edge, with this much time across. */
  from?: (long: number) => number;
  /** Drawn over the screen. It gets how high a value of a channel is, in percent from the top. */
  over?: (y: (channel: ScopeChannel, value: number) => number, long: number) => ReactNode;
  /** Under it, with the channels that show. */
  foot?: (shown: readonly ScopeChannel[], long: number) => ReactNode;
}) {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [turned, setTurned] = useState<{ time?: number; heights: Readonly<Record<string, number>> }>({ heights: {} });
  const timePerDivision = turned.time ?? time;
  const high = ({ id, perDivision = 1 }: ScopeChannel) => turned.heights[id] ?? perDivision;
  const long = timePerDivision * columns;
  const from = begins(long);
  const cursor = usePlotCursor(0, long);
  const shown = channels.filter(({ id }) => !hidden.includes(id));
  const y = (channel: ScopeChannel, value: number) =>
    (0.5 - (value / high(channel) + (channel.offset ?? 0)) / rows) * 100;
  const write = (channel: ScopeChannel, at: number) => {
    const value = channelAt(channel, from + at, at / (time * columns));
    return value === null ? "–" : writeQuantity(Math.abs(value) < 1e-9 ? 0 : value, channel.unit ?? "V");
  };
  const path = (channel: ScopeChannel) =>
    Array.from({ length: STEPS + 1 }, (_, index) => {
      const part = index / STEPS;
      const value = channelAt(channel, from + part * long, (part * long) / (time * columns));
      return value === null ? "" : `${index ? "L" : "M"}${(part * 100).toFixed(2)} ${y(channel, value).toFixed(2)}`;
    }).join("");
  const at = cursor.at;
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="relative" dir="ltr">
        <div
          {...cursor.plot}
          aria-label={label}
          aria-valuetext={
            at === null
              ? `${shown.map(({ name }) => name).join(", ") || "Nothing shown"}, ${writeQuantity(long, "s")} across`
              : `${writeQuantity(at, "s")}: ${shown.map((each) => `${each.name} ${write(each, at)}`).join(", ")}`
          }
          dir="ltr"
          className={cn(
            "relative cursor-crosshair touch-pan-y overflow-clip rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line)",
            line,
          )}
          style={{ height }}
        >
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            strokeLinejoin="round"
            className="absolute inset-0 size-full"
          >
            <path
              d={[
                ...Array.from({ length: columns - 1 }, (_, i) => `M${((i + 1) / columns) * 100} 0V100`),
                ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${((i + 1) / rows) * 100}H100`),
              ].join("")}
              vectorEffect="non-scaling-stroke"
              className="stroke-(--btn-line)"
            />
            <path d="M50 0V100M0 50H100" vectorEffect="non-scaling-stroke" className="stroke-(--btn-faint)" />
            <g className="kazi-draw">
              {channels.map((channel, index) => {
                const { dash, width, tone } = strokes[index % strokes.length];
                return (
                  !hidden.includes(channel.id) && (
                    <path
                      key={channel.id}
                      d={path(channel)}
                      strokeWidth={width}
                      strokeDasharray={dash}
                      strokeLinecap={index % 3 === 2 ? "round" : undefined}
                      vectorEffect="non-scaling-stroke"
                      className={tone}
                    />
                  )
                );
              })}
            </g>
          </svg>
          {channels.length === 0 && (
            <p className="absolute inset-0 grid place-items-center text-(--btn-muted)">
              <span className="bg-(--btn-panel) px-2">{empty}</span>
            </p>
          )}
          {at !== null && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-px bg-(--btn-live)"
              style={{ left: `${(at / long) * 100}%` }}
            />
          )}
        </div>
        {over?.(y, long)}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1">
        {channels.map((channel, index) => {
          const off = hidden.includes(channel.id);
          const { dash, width, tone } = strokes[index % strokes.length];
          return (
            <button
              key={channel.id}
              type="button"
              aria-pressed={!off}
              onClick={() => setHidden(off ? hidden.filter((id) => id !== channel.id) : [...hidden, channel.id])}
              className={cn(
                "-ms-2 me-2 flex cursor-pointer items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1 text-start transition-colors duration-150 hover:bg-(--btn-soft)",
                off && "text-(--btn-muted) line-through",
                line,
              )}
            >
              <svg aria-hidden width="20" height="8" fill="none" className={cn("shrink-0", off && "opacity-40")}>
                <path
                  d="M1 4H19"
                  strokeWidth={width}
                  strokeDasharray={dash}
                  strokeLinecap={index % 3 === 2 ? "round" : undefined}
                  className={tone}
                />
              </svg>
              {channel.name}
              <span className={cn("min-w-14 text-(--btn-muted)", fact)}>
                {at === null || off ? `${writeQuantity(high(channel), channel.unit ?? "V")}/div` : write(channel, at)}
              </span>
            </button>
          );
        })}
        <span aria-hidden className={cn("ms-auto text-(--btn-muted)", fact)}>
          {at === null ? `${writeQuantity(timePerDivision, "s")}/div` : writeQuantity(at, "s")}
        </span>
      </div>
      {controls && channels.length > 0 && (
        <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">
          <Turn
            name="Time"
            text={writeQuantity(timePerDivision, "s")}
            onStep={(up) => setTurned({ ...turned, time: Math.min(10, Math.max(1e-9, stepped(timePerDivision, up))) })}
          />
          {shown.map((channel) => (
            <Turn
              key={channel.id}
              name={channel.name}
              text={writeQuantity(high(channel), channel.unit ?? "V")}
              onStep={(up) =>
                setTurned({
                  ...turned,
                  heights: {
                    ...turned.heights,
                    [channel.id]: Math.min(1e6, Math.max(1e-6, stepped(high(channel), up))),
                  },
                })
              }
            />
          ))}
        </div>
      )}
      {foot?.(shown, long)}
    </div>
  );
}

/** One knob, as two buttons. */
function Turn({ name, text, onStep }: { name: string; text: string; onStep: (up: boolean) => void }) {
  const button = cn(
    "grid h-9 w-9 shrink-0 cursor-pointer place-items-center text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-text)",
    lineInside,
  );
  return (
    <div
      role="group"
      aria-label={`${name} for each division`}
      className="flex min-w-0 items-center overflow-clip rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line)"
    >
      <button type="button" aria-label={`${name}, less`} className={button} onClick={() => onStep(false)}>
        <MinusIcon size={14} />
      </button>
      <span className="min-w-22 border-x border-(--btn-line) px-2.5 py-0.5 text-center leading-tight">
        <span className="block truncate text-[0.6875rem] text-(--btn-muted)">{name}</span>
        <span role="status" className={cn("block", fact)}>
          {text}/div
        </span>
      </span>
      <button type="button" aria-label={`${name}, more`} className={button} onClick={() => onStep(true)}>
        <PlusIcon size={14} />
      </button>
    </div>
  );
}
