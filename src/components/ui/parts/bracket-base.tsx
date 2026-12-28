"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { dress, panel } from "./dress";
import { CheckIcon } from "./signs";
import { Sideways } from "./sideways";

export type BracketSide = {
  name: string;
  /** What they reached, as people read it. */
  score?: string | number;
};
export type BracketMatch = {
  id: string;
  /** The two of them. One that is not known yet can be left out. */
  sides: readonly [BracketSide?, BracketSide?];
  /** Who won: the first or the second. */
  winner?: 0 | 1;
};
export type BracketRound = { name: string; matches: readonly BracketMatch[] };

export type BracketBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The rounds, the first one first. Two matches lead to one in the next round. */
    rounds?: readonly BracketRound[];
    /** What it is, for screen readers. */
    label?: string;
    /** Stands for someone who is not known yet. */
    openLabel?: string;
    /** What screen readers hear for the one who won. */
    winnerLabel?: string;
  };

const NONE: readonly BracketRound[] = [];

/** One match: two names, what they reached, and a check for the one who won. */
export function Match({
  match: { sides, winner },
  openLabel,
  winnerLabel,
}: {
  match: BracketMatch;
  openLabel: string;
  winnerLabel: string;
}) {
  return (
    <ul className={cn(panel, "w-full overflow-clip rounded-[min(0.625rem,var(--btn-corner))] text-[0.8125rem]")}>
      {([0, 1] as const).map((place) => {
        const side = sides[place];
        const won = winner === place;
        return (
          <li
            key={place}
            className={cn(
              "flex h-8 items-center gap-2 px-2.5",
              place > 0 && "border-t border-(--btn-line)",
              won ? "font-medium" : "text-(--btn-muted)",
            )}
          >
            <span className={cn("min-w-0 flex-1 truncate", !side && "text-(--btn-faint)")}>
              {side?.name ?? openLabel}
            </span>
            {won && (
              <>
                <CheckIcon size={14} weight="bold" className="shrink-0 text-(--btn-tone)" />
                <span className="sr-only">{winnerLabel}</span>
              </>
            )}
            {side?.score !== undefined && <span className="shrink-0 font-mono tabular-nums">{side.score}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function BracketBase({
  rounds = NONE,
  label = "Bracket",
  openLabel = "Not known yet",
  winnerLabel = "Winner",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  only,
  ...props
}: BracketBaseProps & {
  /** Shows this round by itself where there is little room. */
  only?: number;
}) {
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-sm",
        only !== undefined && "@container",
      )}
    >
      <Sideways label={label}>
        <ol
          ref={onScreen}
          aria-label={label}
          className={cn("kazi-list flex min-w-max gap-8 p-px", only !== undefined && "@max-xl:min-w-0")}
        >
          {rounds.map(({ name, matches }, round) => (
            <li
              key={round}
              className={cn(
                "flex w-44 flex-col",
                only !== undefined && (round === only ? "@max-xl:w-full" : "@max-xl:hidden"),
              )}
            >
              <p className="pb-3 text-[0.8125rem] font-medium text-(--btn-muted)">{name}</p>
              <ol ref={onScreen} className="kazi-list flex flex-1 flex-col">
                {matches.map((match, index) => {
                  const next = rounds[round + 1];
                  // Two matches meet in the next round. The line goes from one to the middle between both.
                  const pairs = next && next.matches.length < matches.length;
                  const lines = cn(
                    next &&
                      "before:absolute before:start-full before:top-1/2 before:h-px before:w-4 before:bg-(--btn-line)",
                    pairs &&
                      matches[index % 2 ? index - 1 : index + 1] &&
                      cn(
                        "after:absolute after:start-[calc(100%+1rem)] after:h-1/2 after:w-px after:bg-(--btn-line)",
                        index % 2 ? "after:bottom-1/2" : "after:top-1/2",
                      ),
                  );
                  return (
                    <li
                      key={match.id}
                      className={cn(
                        "relative flex flex-1 items-center py-2",
                        lines,
                        only !== undefined && "@max-xl:before:hidden @max-xl:after:hidden",
                      )}
                    >
                      {round > 0 && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute end-full top-1/2 h-px w-4 bg-(--btn-line)",
                            only !== undefined && "@max-xl:hidden",
                          )}
                        />
                      )}
                      <Match {...{ match, openLabel, winnerLabel }} />
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
      </Sideways>
    </div>
  );
}
