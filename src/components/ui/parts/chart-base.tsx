"use client";

import { onScreen } from "@/lib/on-screen";
import { hue } from "./button-parts";
import {
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dashes, shades, ticks } from "./chart-parts";
import { dress } from "./dress";

export type ChartSeries = {
  name: string;
  /** One number for each label. `null` leaves a gap. */
  values: readonly (number | null)[];
};

export type ChartBaseProps = Omit<ComponentProps<"figure">, "children" | "title"> &
  Look & {
    /** A line or an area for change over time, columns or bars to compare amounts. Bars lie down, for long names. */
    variant?: "line" | "area" | "column" | "bar";
    /** What stands along the axis, such as months. */
    labels?: readonly string[];
    /** The numbers. One series, or up to four. */
    series?: readonly ChartSeries[];
    /** What the chart shows. It is above it, and names it for screen readers. */
    title?: string;
    /** A quieter line under the title, such as the unit or the time it covers. */
    description?: ReactNode;
    /** How high it is, in pixels. Bars are as high as they need to be. */
    height?: number;
    /** Writes a number, such as `(value) => value + " ms"`. */
    format?: (value: number) => string;
    /** Writes the amounts at the ends of columns and bars, or at the last point of a line. */
    showValues?: boolean;
    /** Leaves out the names of the series. */
    hideLegend?: boolean;
    /** A dot at every number of a line or an area. The one under the pointer, or picked with the arrow keys, grows and says its number. */
    dots?: boolean;
    /** What is behind a line, an area or columns: lines at the numbers, a fine grid, or a field of small dots. */
    backdrop?: "lines" | "grid" | "dots";
  };

type Extras = {
  /** The place that is being read. Given, the chart does not follow the pointer itself. */
  active?: number | null;
  /** How the columns and bars of each series are filled. */
  fill?: (index: number) => CSSProperties;
  /** What stands in place of the names of the series. */
  legend?: ReactNode;
  /** How many words fit along the foot. */
  words?: number;
};

const NO_LABELS: readonly string[] = [];
const NO_SERIES: readonly ChartSeries[] = [];
const plain = (value: number) => value.toLocaleString("en-US");

export function ChartBase({
  variant = "line",
  labels = NO_LABELS,
  series: all = NO_SERIES,
  title,
  description,
  height = 200,
  format = plain,
  showValues = false,
  hideLegend = false,
  dots = false,
  backdrop = "lines",
  active,
  fill,
  legend,
  words = 8,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ChartBaseProps & Extras) {
  const own = useId();
  const [spot, setSpot] = useState<readonly [each: number, index: number] | null>(null);
  const series = all.slice(0, shades.length);
  const numbers = series.flatMap(({ values }) => values.filter((value) => value !== null));
  const lying = variant === "bar";
  const lines = variant === "line" || variant === "area";
  // Lengths only compare from zero. A line may start higher.
  const marks = ticks(
    variant === "line" && numbers.length ? Math.min(...numbers) : Math.min(0, ...numbers),
    Math.max(variant === "line" && numbers.length ? -Infinity : 0, ...numbers),
  );
  const [low, high] = [marks[0], marks[marks.length - 1]];
  const at = (value: number) => ((value - low) / (high - low || 1)) * 100;
  const zero = Math.max(0, Math.min(100, at(0)));
  const along = (index: number) => (labels.length < 2 ? 50 : (index / (labels.length - 1)) * 100);
  // As many words as there is room for.
  const every = Math.max(1, Math.ceil(labels.length / words));

  // Where it is narrow, every other word goes.
  const thin = (index: number) => (labels.length / every > 5 && (index / every) % 2 === 1 ? "@max-xs:hidden" : "");

  const reads = dots && lines && active === undefined;
  const known = (each: number, index: number) => typeof series[each]?.values[index] === "number";
  const now = reads && spot && known(...spot) ? spot : null;
  const near = (event: PointerEvent<HTMLElement>) => {
    const area = event.currentTarget.querySelector("[data-plot]")?.getBoundingClientRect();
    if (!area?.width || !area.height) return;
    const x = ((event.clientX - area.left) / area.width) * 100;
    const y = ((area.bottom - event.clientY) / area.height) * 100;
    if (x < -4 || x > 104 || y < -12 || y > 104) return setSpot(null);
    const all = series.flatMap(({ values }, each) =>
      values.flatMap((value, index) =>
        value === null ? [] : [{ each, index, far: [Math.abs(along(index) - x), Math.abs(at(value) - y)] as const }],
      ),
    );
    const closest = Math.min(...all.map(({ far }) => far[0]));
    const found = all.filter(({ far }) => far[0] <= closest + 0.01).sort((a, b) => a.far[1] - b.far[1])[0];
    if (found) setSpot([found.each, found.index]);
  };
  const keys = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setSpot(null);
    const [each, index] = now ?? [0, -1];
    const places = labels.map((_, place) => place).filter((place) => known(each, place));
    const next = {
      ArrowRight: places.find((place) => place > index),
      ArrowLeft: now ? [...places].reverse().find((place) => place < index) : places[places.length - 1],
      Home: places[0],
      End: places[places.length - 1],
    }[event.key];
    const other = { ArrowDown: each + 1, ArrowUp: each - 1 }[event.key];
    if (next === undefined && other === undefined) return;
    event.preventDefault();
    if (next !== undefined) setSpot([each, next]);
    else if (other !== undefined && known(other, Math.max(0, index))) setSpot([other, Math.max(0, index)]);
  };

  return (
    <figure
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "relative w-full min-w-0 text-start text-[0.75rem]",
      )}
    >
      {(title || description || legend || (series.length > 1 && !hideLegend)) && (
        <figcaption className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <span className="min-w-0">
            {title && <span className="block text-sm font-medium tracking-[-0.005em]">{title}</span>}
            {description && (
              <span className="block text-[0.8125rem] leading-snug text-(--btn-muted)">{description}</span>
            )}
          </span>
          {legend}
          {!legend && series.length > 1 && !hideLegend && (
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-(--btn-muted)">
              {series.map(({ name }, index) => (
                <span key={name} className="inline-flex items-center gap-1.5">
                  <Swatch index={index} lined={lines} style={fill?.(index)} />
                  {name}
                </span>
              ))}
            </span>
          )}
        </figcaption>
      )}
      {!numbers.length ? (
        <p
          className="grid place-items-center rounded-[min(0.75rem,var(--btn-corner))] border border-dashed border-(--btn-line) text-[0.8125rem] text-(--btn-muted)"
          style={{ height }}
        >
          No numbers yet
        </p>
      ) : lying ? (
        <div
          ref={onScreen}
          data-plot=""
          aria-hidden
          className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5"
        >
          {labels.map((label, index) => (
            <div key={index} className="contents">
              <span className="max-w-40 truncate text-[0.8125rem] text-(--btn-muted)">{label}</span>
              <span className="grid gap-0.5">
                {series.map(({ name, values }, each) => {
                  const value = values[index];
                  if (value === null || value === undefined) return <span key={name} className="h-3" />;
                  const [from, to] = [Math.min(zero, at(value)), Math.max(zero, at(value))];
                  return (
                    <span
                      key={name}
                      className={cn("flex items-center", series.length > 1 ? "h-2.5" : "h-4", showValues && "pe-14")}
                    >
                      <span className="relative h-full w-full">
                        <span
                          className={cn(
                            "kazi-grow-x absolute inset-y-0 min-w-px bg-(--btn-live)",
                            value < 0
                              ? "origin-right! rounded-s-[min(0.25rem,var(--btn-corner))]"
                              : "rounded-e-[min(0.25rem,var(--btn-corner))]",
                          )}
                          style={{
                            insetInlineStart: `${from}%`,
                            width: `${to - from}%`,
                            background: hue(each),
                            ["--step" as string]: index,
                            ...fill?.(each),
                          }}
                        />
                        {showValues && (
                          <span
                            className="absolute top-1/2 -translate-y-1/2 ps-2 font-mono whitespace-nowrap text-(--btn-text) tabular-nums"
                            style={{ insetInlineStart: `${to}%` }}
                          >
                            {format(value)}
                          </span>
                        )}
                      </span>
                    </span>
                  );
                })}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div
          {...(reads
            ? {
                role: "group",
                tabIndex: 0,
                "aria-label": `${title ?? "Chart"}, arrow keys read the numbers`,
                onKeyDown: keys,
                onPointerMove: near,
                onPointerDown: near,
                onPointerLeave: () => setSpot(null),
                onBlur: () => setSpot(null),
              }
            : {})}
          className={cn(
            reads &&
              "touch-pan-y rounded-[min(0.5rem,var(--btn-corner))] outline-none focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-(--btn-muted)",
          )}
        >
          <div aria-hidden className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
            {/* The longest number makes the room. */}
            <div className="relative font-mono text-end text-(--btn-muted) tabular-nums" style={{ height }}>
              {marks.map((mark) => (
                <span key={mark} className="invisible block h-0">
                  {format(mark)}
                </span>
              ))}
              {marks.map((mark) => (
                <span
                  key={mark}
                  className="absolute end-0 translate-y-1/2 leading-none"
                  style={{ bottom: `${at(mark)}%` }}
                >
                  {format(mark)}
                </span>
              ))}
            </div>
            <div ref={onScreen} data-plot="" className="relative" style={{ height }}>
              {backdrop !== "lines" && <Field kind={backdrop} id={own} />}
              {marks.map((mark) => (
                <span
                  key={mark}
                  className={cn(
                    "absolute inset-x-0 h-px",
                    backdrop !== "lines" && mark !== 0 && "hidden",
                    mark === 0 ? "bg-(--btn-faint)" : "bg-(--look-grid,var(--btn-line)) opacity-60",
                  )}
                  style={{ bottom: `${at(mark)}%` }}
                />
              ))}
              {lines ? (
                <>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="kazi-draw absolute inset-0 size-full overflow-visible"
                    fill="none"
                  >
                    {series.map(({ name, values }, index) =>
                      runs(values).map((run) => {
                        const line = run
                          .map(
                            ([x, value], step) =>
                              `${step ? "L" : "M"}${along(x).toFixed(3)} ${(100 - at(value)).toFixed(3)}`,
                          )
                          .join("");
                        return (
                          <g key={`${name}-${run[0][0]}`} stroke={hue(index)}>
                            {variant === "area" && (
                              <path
                                d={`${line}V${100 - zero}H${along(run[0][0])}Z`}
                                fill={hue(index)}
                                fillOpacity={0.1}
                                stroke="none"
                              />
                            )}
                            <path
                              d={line}
                              strokeWidth="2"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                              strokeDasharray={dashes[index]}
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        );
                      }),
                    )}
                  </svg>
                  {dots &&
                    series.map(({ name, values }, each) =>
                      values.map(
                        (value, index) =>
                          value !== null && (
                            <span
                              key={`${name}-${index}`}
                              className="absolute size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-(--btn-panel)"
                              style={{ left: `${along(index)}%`, bottom: `${at(value)}%` }}
                            >
                              <span
                                className="block size-full rounded-full bg-(--btn-live)"
                                style={{ background: hue(each) }}
                              />
                            </span>
                          ),
                      ),
                    )}
                  {/* Where each one is now. */}
                  {series.map(({ name, values }, index) => {
                    const last = values.reduce<number>((found, value, index) => (value === null ? found : index), -1);
                    const value = values[last];
                    if (value === null || value === undefined) return null;
                    return (
                      <span
                        key={name}
                        className="absolute size-0"
                        style={{ left: `${along(last)}%`, bottom: `${at(value)}%` }}
                      >
                        <span className="absolute -start-1 -top-1 size-2 rounded-full bg-(--btn-panel)">
                          <span
                            className="block size-full rounded-full bg-(--btn-live)"
                            style={{ background: hue(index) }}
                          />
                        </span>
                        {showValues && (
                          <span className="absolute end-0 bottom-2 font-mono whitespace-nowrap tabular-nums">
                            {format(value)}
                          </span>
                        )}
                      </span>
                    );
                  })}
                  {/* The one that is read is a ring, so it differs in shape and not only in size. */}
                  {series.map(({ name, values }, each) => {
                    const index = active ?? (now?.[0] === each ? now[1] : -1);
                    const value = values[index];
                    return (
                      typeof value === "number" && (
                        <span
                          key={name}
                          data-active=""
                          className="pointer-events-none absolute z-1 size-0"
                          style={{ left: `${along(index)}%`, bottom: `${at(value)}%` }}
                        >
                          <span className="absolute -start-1.5 -top-1.5 size-3 rounded-full border-2 border-(--btn-live) bg-(--btn-panel)" />
                          {now && (
                            <span
                              className={cn(
                                "absolute rounded-[min(0.375rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-float) px-1.5 py-1 font-mono leading-none whitespace-nowrap tabular-nums",
                                along(index) > 50 ? "right-3" : "left-3",
                                at(value) > 50 ? "top-2" : "bottom-2",
                              )}
                            >
                              {format(value)}
                            </span>
                          )}
                        </span>
                      )
                    );
                  })}
                </>
              ) : (
                <div className="absolute inset-0 flex">
                  {labels.map((label, index) => (
                    <span key={index} className="flex min-w-0 flex-1 justify-center">
                      <span className="flex h-full w-3/4 justify-center gap-0.5">
                        {series.map(({ name, values }, each) => {
                          const value = values[index];
                          if (value === null || value === undefined)
                            return <span key={name} className="max-w-6 flex-1" />;
                          const [from, to] = [Math.min(zero, at(value)), Math.max(zero, at(value))];
                          return (
                            <span key={name} className="relative h-full max-w-6 min-w-0 flex-1">
                              <span
                                className={cn(
                                  "kazi-grow-y absolute inset-x-0 min-h-px bg-(--btn-live)",
                                  value < 0
                                    ? "origin-top! rounded-b-[min(0.25rem,var(--btn-corner))]"
                                    : "rounded-t-[min(0.25rem,var(--btn-corner))]",
                                )}
                                style={{
                                  bottom: `${from}%`,
                                  height: `${to - from}%`,
                                  background: hue(each),
                                  ["--step" as string]: index,
                                  ["--step" as string]: index,
                                  ...fill?.(each),
                                }}
                              />
                              {showValues && (
                                <span
                                  className="absolute inset-x-1/2 flex justify-center pb-1 font-mono whitespace-nowrap tabular-nums"
                                  style={{ bottom: `${to}%` }}
                                >
                                  <span>{format(value)}</span>
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <span />
            <div className={cn("@container relative mt-2 h-4 text-(--btn-muted)", !lines && "flex")}>
              {labels.map((label, index) =>
                lines ? (
                  index % every === 0 && (
                    <span
                      key={index}
                      className={cn(
                        "absolute whitespace-nowrap",
                        thin(index),
                        index === 0 ? "" : index === labels.length - 1 ? "-translate-x-full" : "-translate-x-1/2",
                      )}
                      style={{ left: `${along(index)}%` }}
                    >
                      {label}
                    </span>
                  )
                ) : (
                  <span key={index} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
                    {index % every === 0 && <span className={thin(index)}>{label}</span>}
                  </span>
                ),
              )}
            </div>
          </div>
          {reads && (
            <span aria-live="polite" className="sr-only">
              {now && `${labels[now[1]] ?? ""}: ${series[now[0]].name} ${format(series[now[0]].values[now[1]] ?? 0)}`}
            </span>
          )}
        </div>
      )}
      {/* The same numbers for screen readers. */}
      {numbers.length > 0 && (
        <div className="sr-only">
          <table>
            <caption>{title ?? "Chart"}</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                {series.map(({ name }) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((label, index) => (
                <tr key={index}>
                  <th scope="row">{label}</th>
                  {series.map(({ name, values }) => (
                    <td key={name}>
                      {values[index] === null || values[index] === undefined ? "No number" : format(values[index])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}

/** A quiet field behind the numbers. Its lines are the ones that part everything else. */
const Field = ({ kind, id }: { kind: "grid" | "dots"; id: string }) => (
  <svg data-field={kind} className="absolute inset-0 size-full" fill="none">
    <defs>
      <pattern
        id={id}
        width={kind === "grid" ? 24 : 12}
        height={kind === "grid" ? 24 : 12}
        patternUnits="userSpaceOnUse"
      >
        {kind === "grid" ? (
          <path d="M0 .5H24M.5 0V24" stroke="var(--btn-line)" opacity="0.7" />
        ) : (
          <circle cx="6" cy="6" r="0.875" fill="var(--btn-faint)" opacity="0.55" />
        )}
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

const Swatch = ({ index, lined, style }: { index: number; lined: boolean; style?: CSSProperties }) =>
  lined ? (
    <svg viewBox="0 0 18 4" aria-hidden className="h-1 w-4.5">
      <path d="M1 2H17" stroke={hue(index)} strokeWidth="2" strokeLinecap="round" strokeDasharray={dashes[index]} />
    </svg>
  ) : (
    <span
      aria-hidden
      className="size-2.5 rounded-[0.1875rem] bg-(--btn-live)"
      style={{ background: hue(index), ...style }}
    />
  );

/** The stretches between gaps, as where they are and how much. */
function runs(values: readonly (number | null)[]) {
  const found: [number, number][][] = [];
  let open = false;
  values.forEach((value, index) => {
    if (value === null) return void (open = false);
    if (open) found[found.length - 1].push([index, value]);
    else found.push([[index, value]]);
    open = true;
  });
  return found;
}
