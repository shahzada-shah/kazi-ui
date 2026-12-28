"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { fact, lineInside, useStill } from "./parts/button-parts";
import { dress } from "./parts/dress";
import { CheckIcon, LockIcon } from "./parts/signs";

export type TierNeed = {
  label: string;
  /** How far it is, such as `12 of 20`. */
  value?: ReactNode;
  met: boolean;
};
export type Tier = {
  name: string;
  /** From this many points on. */
  at: number;
  /** What else it takes. */
  needs?: readonly TierNeed[];
  /** What someone gets with it. */
  gives?: readonly string[];
};
export type TierTrackProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The points someone has. */
    value?: number;
    /** The tiers, from the lowest. The first mostly starts at 0. */
    tiers?: readonly Tier[];
    /** What the track is for. */
    label?: string;
    /** Writes points. */
    format?: (value: number) => string;
    /** What the small words say. */
    labels?: Partial<typeof words>;
    /** Only the track, without what a tier takes and gives. */
    compact?: boolean;
  };

const words = {
  now: "You are here",
  needs: "What it takes",
  gives: "What you get",
  top: "The highest there is",
  met: "done",
  open: "not yet",
};
const NONE: readonly Tier[] = [];
const plain = (value: number) => value.toLocaleString("en-US");

export function TierTrack({
  value = 0,
  tiers = NONE,
  label = "Tiers",
  format = plain,
  labels,
  compact = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TierTrackProps) {
  const say = { ...words, ...labels };
  const still = useStill(motion);
  // A tier counts once its points are there, and everything else it takes, and all tiers before it.
  let reached = -1;
  for (const [index, tier] of tiers.entries()) {
    if (value < tier.at || tier.needs?.some(({ met }) => !met)) break;
    reached = index;
  }
  const next = tiers[reached + 1];
  const [picked, setPicked] = useState<number | null>(null);
  const at = Math.min(tiers.length - 1, picked ?? (next ? reached + 1 : reached));
  const shown = tiers[at];
  // Each tier has the same room, whatever its points, so the names never lie on each other.
  const part = (() => {
    if (tiers.length < 2) return value > 0 ? 1 : 0;
    const last = tiers.length - 1;
    for (let index = 0; index < last; index++) {
      const [from, to] = [tiers[index].at, tiers[index + 1].at];
      if (value < to) return (index + Math.max(0, (value - from) / (to - from || 1))) / last;
    }
    return 1;
  })();
  const inset = tiers.length ? 50 / tiers.length : 0;
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span>
          <span className="text-(--btn-muted)">{label} </span>
          <span className="font-medium">{tiers[reached]?.name ?? "–"}</span>
        </span>
        <span className="text-[0.8125rem] text-(--btn-muted)">
          {next ? (
            next.at > value ? (
              <>
                <span className={fact}>{format(next.at - value)}</span> to {next.name}
              </>
            ) : (
              `More to do for ${next.name}`
            )
          ) : (
            tiers.length > 0 && say.top
          )}
        </span>
      </div>
      {tiers.length === 0 ? (
        <p className="py-10 text-center text-(--btn-muted)">No tiers yet</p>
      ) : (
        <div className="relative mt-4">
          <span
            aria-hidden
            className="absolute top-[0.6875rem] h-0.5 bg-(--btn-soft-hover)"
            style={{ insetInline: `${inset}%` }}
          >
            <span
              className={cn(
                "block h-full bg-(--btn-live)",
                !still && "transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ width: `${part * 100}%` }}
            />
          </span>
          <ol
            role="list"
            aria-label={label}
            onKeyDown={(event) => rove(event)}
            className="relative m-0 flex list-none p-0"
          >
            {tiers.map((tier, index) => {
              const done = index <= reached;
              const inside = (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-6 place-items-center rounded-full border-2",
                      done
                        ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                        : "border-(--btn-line) bg-(--btn-panel) text-(--btn-muted)",
                    )}
                  >
                    {done ? <CheckIcon size={13} weight="bold" /> : <LockIcon className="size-3" />}
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 max-w-full truncate px-1",
                      index === reached ? "font-medium" : !done && "text-(--btn-muted)",
                    )}
                  >
                    {tier.name}
                    <span className="sr-only">, {index === reached ? say.now : done ? say.met : say.open}</span>
                  </span>
                  <span className={cn("text-(--btn-muted)", fact)}>{format(tier.at)}</span>
                </>
              );
              const shape = "flex w-full min-w-0 flex-col items-center";
              return (
                <li key={tier.name} aria-current={index === reached ? "step" : undefined} className="min-w-0 flex-1">
                  {compact ? (
                    <div className={shape}>{inside}</div>
                  ) : (
                    <button
                      type="button"
                      data-item=""
                      aria-pressed={index === at}
                      tabIndex={index === at ? 0 : -1}
                      onClick={() => setPicked(index)}
                      className={cn(shape, "cursor-default rounded-[min(0.5rem,var(--btn-corner))]", lineInside)}
                    >
                      {inside}
                      <span
                        aria-hidden
                        className={cn(
                          "mt-2 h-0.5 w-8 rounded-full transition-colors duration-150",
                          index === at ? "bg-(--btn-live)" : "bg-transparent",
                        )}
                      />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {!compact && shown && (
        <section
          aria-label={shown.name}
          aria-live="polite"
          className="grid gap-x-8 gap-y-4 border-t border-(--btn-line) pt-4 sm:grid-cols-2"
        >
          <div>
            <p className="mb-2 text-[0.8125rem] text-(--btn-muted)">{say.needs}</p>
            <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-1.5 p-0">
              {[
                {
                  label: `${format(shown.at)} points`,
                  value: format(Math.min(value, shown.at)),
                  met: value >= shown.at,
                },
                ...(shown.needs ?? []),
              ].map((need) => (
                <li key={need.label} className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded-full",
                      need.met ? "text-(--btn-tone)" : "border border-(--btn-faint)",
                    )}
                  >
                    {need.met && <CheckIcon size={14} weight="bold" />}
                  </span>
                  <span className={cn("min-w-0 flex-1", need.met && "text-(--btn-muted)")}>
                    {need.label}
                    <span className="sr-only">, {need.met ? say.met : say.open}</span>
                  </span>
                  {!need.met && <span className={cn("text-(--btn-muted)", fact)}>{need.value}</span>}
                </li>
              ))}
            </ul>
          </div>
          {shown.gives && shown.gives.length > 0 && (
            <div>
              <p className="mb-2 text-[0.8125rem] text-(--btn-muted)">{say.gives}</p>
              <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-1.5 p-0">
                {shown.gives.map((each) => (
                  <li key={each} className={at > reached ? "text-(--btn-muted)" : undefined}>
                    {each}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
