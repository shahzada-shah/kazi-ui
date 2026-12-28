"use client";

import { onScreen } from "@/lib/on-screen";
import type { CSSProperties, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { fact, lineInside } from "./button-parts";
import { SettingCard, type SettingCardProps } from "./setting-parts";

export type PanelCircuit = {
  id: string;
  /** What it feeds. */
  name: string;
  /** What its breaker lets through, in amperes. */
  amps: number;
  /** What it carries now, in amperes. */
  load?: number;
  /** Its breaker went off by itself. */
  tripped?: boolean;
  /** How many places its breaker takes. One of two feeds a stove or a charger from both sides of the supply. */
  poles?: 1 | 2 | 3;
};
export type BreakersBaseProps = SettingCardProps & {
  /** The circuits, by number. The odd ones are on the left. */
  circuits?: readonly PanelCircuit[];
  /** What the main breaker lets through, in amperes. It is drawn on top, and switches everything. */
  mainAmps?: number;
  /** The ones that are off, when you keep that yourself. The main breaker is `main`. */
  off?: readonly string[];
  /** The ones that are off at the start. */
  defaultOff?: readonly string[];
  /** Runs with the ones that are off, after each change. */
  onOffChange?: (off: string[]) => void;
  /** Shows it, and lets nobody switch. */
  readOnly?: boolean;
  /** What it says without circuits. */
  empty?: ReactNode;
  /** The words on it. */
  labels?: Partial<typeof words>;
};

const words = { on: "On", off: "Off", tripped: "Tripped", main: "Main", dead: "No power" };
/** The main breaker, among the ones that are off. */
export const MAIN = "main";
const NONE: readonly PanelCircuit[] = [];

const tidy = (value: number) => Math.round(value * 10) / 10;

/** The numbers each circuit takes: the next free place, odd on the left and even on the right. */
export function placesOf(circuits: readonly PanelCircuit[]) {
  const next = [1, 2];
  return circuits.map(({ poles = 1 }) => {
    const side = next[0] < next[1] ? 0 : 1;
    const first = next[side];
    next[side] += poles * 2;
    return Array.from({ length: poles }, (_, pole) => first + pole * 2);
  });
}

/** The lever of a breaker. It points to the bus when it is on, and stops halfway when it trips. */
function Lever({
  amps,
  on,
  tripped,
  right,
  poles,
}: {
  amps: number;
  on: boolean;
  tripped?: boolean;
  right?: boolean;
  poles: number;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex w-16 shrink-0 items-center rounded-[min(0.375rem,var(--btn-corner))] border bg-(--btn-soft) p-[3px]",
        tripped ? "border-(--btn-amber)" : "border-(--btn-faint)",
      )}
      style={{ height: 32 + (poles - 1) * 24 }}
    >
      {/* What the lever uncovers says where it is, with the signs that are on real ones. */}
      {!tripped && (
        <span
          className={cn(
            "absolute inset-y-0 grid w-6 place-items-center text-[0.6875rem] text-(--btn-muted)",
            on ? cn("start-1", right && "@lg:start-auto @lg:end-1") : cn("end-1", right && "@lg:start-1 @lg:end-auto"),
            fact,
          )}
        >
          {on ? "I" : "O"}
        </span>
      )}
      <span
        className={cn(
          "relative grid h-full w-8 place-items-center rounded-[min(0.25rem,var(--btn-corner))] transition-[translate,background-color] duration-200 motion-reduce:transition-none",
          fact,
          "text-[0.75rem]",
          on
            ? "bg-(--btn-live-solid) text-(--btn-live-on)"
            : "border border-(--btn-faint) bg-(--btn-panel) text-(--btn-muted)",
          tripped
            ? "translate-x-[13px]"
            : on
              ? cn("translate-x-[24px]", right && "@lg:translate-x-0")
              : right && "@lg:translate-x-[24px]",
        )}
      >
        {amps}
      </span>
    </span>
  );
}

export function BreakersBase({
  circuits = NONE,
  mainAmps,
  off,
  defaultOff = [],
  onOffChange,
  readOnly = false,
  empty = "No circuits",
  labels,
  title = "Breaker panel",
  beside,
  under,
  perPhase = false,
  ...props
}: BreakersBaseProps & {
  /** Beside the number of a place. */
  beside?: (place: number) => ReactNode;
  /** Under all of them, with the ones that are off. */
  under?: (off: readonly string[]) => ReactNode;
  /** The main breaker counts each phase by itself, so the sum says nothing about it. */
  perPhase?: boolean;
}) {
  const say = { ...words, ...labels };
  const [out, setOut] = useKept<readonly string[]>(off, defaultOff, (next) => onOffChange?.([...next]));
  const flip = (id: string) => {
    if (!readOnly) setOut(out.includes(id) ? out.filter((each) => each !== id) : [...out, id]);
  };
  const powered = mainAmps === undefined || !out.includes(MAIN);
  const total = circuits.reduce(
    (sum, { id, load = 0, tripped }) => sum + (!powered || out.includes(id) || tripped ? 0 : load),
    0,
  );
  const measured = circuits.some(({ load }) => load !== undefined);
  const places = placesOf(circuits);
  const rows = Math.max(0, ...places.map((each) => Math.ceil(each[each.length - 1] / 2)));
  const pressed = cn(
    "transition-colors duration-150",
    readOnly ? "cursor-default" : "cursor-pointer hover:bg-(--btn-soft)",
    lineInside,
  );
  return (
    <SettingCard
      description={measured ? `${tidy(total)}${mainAmps && !perPhase ? ` of ${mainAmps}` : ""} A in use` : undefined}
      {...props}
      title={title}
      name="Breaker panel"
    >
      {circuits.length === 0 ? (
        <p className="border-t border-(--btn-line) p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <div className="@container border-t border-(--btn-line)">
          {mainAmps !== undefined && (
            <button
              type="button"
              role="switch"
              aria-checked={powered}
              aria-label={`${say.main}, ${mainAmps} A`}
              aria-readonly={readOnly || undefined}
              onClick={() => flip(MAIN)}
              className={cn(
                "relative flex w-full items-center justify-between gap-3 border-b border-(--btn-line) px-(--in) py-3.5 text-start @lg:grid @lg:grid-cols-[1fr_auto_1fr]",
                pressed,
              )}
            >
              <span className="font-medium">{say.main}</span>
              <Lever amps={mainAmps} on={powered} poles={1} />
              <span className="hidden text-end text-[0.8125rem] text-(--btn-muted) @lg:block">
                {powered ? say.on : say.off}
              </span>
              <Bus on={powered} className="top-[calc(50%+16px)]" />
            </button>
          )}
          <div className="relative">
            <Bus on={powered} className="top-0" />
            <ol ref={onScreen} role="list" className="kazi-list m-0 grid list-none grid-cols-1 p-0 @lg:grid-cols-2">
              {circuits
                .map((circuit, index) => ({ circuit, own: places[index] }))
                .sort((a, b) => a.own[0] - b.own[0])
                .map(({ circuit: { id, name, amps, load, tripped: jumped, poles = 1 }, own }) => {
                  const isOff = out.includes(id);
                  const tripped = Boolean(jumped) && !isOff;
                  const on = !isOff && !tripped;
                  const live = on && powered;
                  const state = isOff ? say.off : tripped ? say.tripped : say.dead;
                  const part = load === undefined ? 0 : load / amps;
                  const right = own[0] % 2 === 0;
                  const row = Math.ceil(own[0] / 2);
                  return (
                    <li
                      key={id}
                      style={{ "--at": `${row} / span ${poles}`, "--side": right ? 2 : 1 } as CSSProperties}
                      className={cn(
                        "min-w-0 border-b border-(--btn-line) last:border-b-0 @lg:[grid-column:var(--side)] @lg:[grid-row:var(--at)]",
                        row + poles - 1 === rows ? "@lg:border-b-0" : "@lg:last:border-b",
                      )}
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={`${own.join(" and ")}, ${name}, ${amps} A${load === undefined ? "" : `, carries ${live ? load : 0} A`}${tripped ? `, ${say.tripped}` : ""}`}
                        aria-readonly={readOnly || undefined}
                        onClick={() => flip(id)}
                        className={cn(
                          "relative flex h-full w-full items-center gap-3 px-(--in) py-3 text-start",
                          right && "@lg:flex-row-reverse @lg:text-end",
                          pressed,
                        )}
                      >
                        <span
                          className={cn(
                            "flex min-w-6 shrink-0 flex-col gap-1 text-(--btn-muted)",
                            right && "@lg:items-end",
                            fact,
                          )}
                        >
                          {own.map((place) => (
                            <span key={place} className={cn("flex gap-1.5", right && "@lg:flex-row-reverse")}>
                              {place}
                              {beside?.(place)}
                            </span>
                          ))}
                        </span>
                        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-1.5">
                          <span className="flex min-w-0 items-baseline justify-between gap-3">
                            <span className={cn("min-w-0 truncate", !live && "text-(--btn-muted)")}>{name}</span>
                            {live ? (
                              load !== undefined && (
                                <span
                                  className={cn(
                                    "shrink-0",
                                    fact,
                                    part > 1
                                      ? "text-(--btn-red)"
                                      : part > 0.8
                                        ? "text-(--btn-amber)"
                                        : "text-(--btn-muted)",
                                  )}
                                >
                                  {load} A
                                </span>
                              )
                            ) : (
                              <span
                                className={cn(
                                  "shrink-0 text-[0.8125rem]",
                                  tripped ? "text-(--btn-amber)" : "text-(--btn-muted)",
                                )}
                              >
                                {state}
                              </span>
                            )}
                          </span>
                          {load !== undefined && (
                            <span
                              aria-hidden
                              className={cn("flex h-0.5 bg-(--btn-soft-hover)", right && "@lg:justify-end")}
                            >
                              <span
                                className={cn(
                                  "h-full transition-[width] duration-300 motion-reduce:transition-none",
                                  part > 1 ? "bg-(--btn-red)" : part > 0.8 ? "bg-(--btn-amber)" : "bg-(--btn-live)",
                                )}
                                style={{ width: live ? `${Math.min(1, part) * 100}%` : 0 }}
                              />
                            </span>
                          )}
                        </span>
                        <Lever {...{ amps, on, tripped, right, poles }} />
                        {/* Where it takes its power from the bus, once for each pole. */}
                        {own.map((place, pole) => (
                          <span
                            key={place}
                            aria-hidden
                            className={cn(
                              "absolute hidden h-0.5 w-(--in) @lg:block",
                              right ? "start-0" : "end-0",
                              powered ? "bg-(--btn-live)" : "bg-(--btn-faint)",
                            )}
                            style={{ top: `calc(50% - 1px + ${(pole - (poles - 1) / 2) * 24}px)` }}
                          />
                        ))}
                      </button>
                    </li>
                  );
                })}
            </ol>
          </div>
          {under?.(powered ? out : circuits.map(({ id }) => id))}
        </div>
      )}
    </SettingCard>
  );
}

/** The bar in the middle that every breaker sits on. */
function Bus({ on, className }: { on: boolean; className: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-0 left-1/2 z-1 hidden w-[3px] -translate-x-1/2 transition-colors duration-200 @lg:block",
        on ? "bg-(--btn-live)" : "bg-(--btn-faint)",
        className,
      )}
    />
  );
}
