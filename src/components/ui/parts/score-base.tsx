"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Count, fact, lineInside, useStill } from "./button-parts";
import { dress, panel } from "./dress";

export type ScoreSide = {
  name: string;
  /** Two or three letters, for the table of periods. */
  short?: string;
  /** Its mark: a logo or a flag. */
  mark?: ReactNode;
  score?: number;
  /** What it has won and lost so far, such as `12–4`. It shows before the start. */
  record?: string;
  /** The points of each period. */
  periods?: readonly (number | null)[];
};
export type ScoreBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The two sides. The one that travels stands first. */
    sides?: readonly [ScoreSide, ScoreSide];
    /** Whether it is still to come, on, or over. */
    state?: "before" | "live" | "over";
    /** The clock, the day or the time it starts, such as `3rd 4:12`. */
    clock?: string;
    /** Across from the clock, such as where it can be seen. */
    detail?: ReactNode;
    /** What the periods are called. Left out, they are counted. */
    periodNames?: readonly string[];
    /** Makes the whole card a link. */
    href?: string;
    /** The words screen readers hear. */
    labels?: Partial<typeof words>;
  };

const words = { before: "Starts", live: "Live", over: "Final", total: "Total", won: "won" };
const NOBODY = [{ name: "Away" }, { name: "Home" }] as const;

export function ScoreBase({
  sides = NOBODY,
  state = "before",
  clock,
  detail,
  periodNames,
  href,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  foot,
  ...props
}: ScoreBaseProps & { foot?: ReactNode }) {
  const say = { ...words, ...labels };
  const still = useStill(motion);
  const [away, home] = sides;
  const lead = (away.score ?? 0) - (home.score ?? 0);
  const winner = state === "over" && lead !== 0 ? (lead > 0 ? 0 : 1) : null;
  const count = Math.max(away.periods?.length ?? 0, home.periods?.length ?? 0);
  const said = `${away.name}${state === "before" ? "" : ` ${away.score ?? 0}`}, ${home.name}${state === "before" ? "" : ` ${home.score ?? 0}`}, ${say[state]}${clock ? ` ${clock}` : ""}`;
  const head = (
    <>
      <div className="flex items-center justify-between gap-4 px-4 pt-3.5 text-[0.8125rem] text-(--btn-muted)">
        <span className={cn("flex items-center gap-2", state === "live" && "font-medium text-(--btn-text)")}>
          {state === "live" && (
            <span
              aria-hidden
              className="size-1.5 animate-pulse rounded-full bg-(--btn-red) motion-reduce:animate-none"
            />
          )}
          <span className={state === "before" && clock ? "sr-only" : undefined}>{say[state]}</span>
          {clock && <span className="tabular-nums">{clock}</span>}
        </span>
        <span className="truncate">{detail}</span>
      </div>
      <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-1.5 px-4 py-3.5">
        {sides.map((side, index) => {
          const lost = winner !== null && winner !== index;
          return (
            <li key={index} className={cn("flex items-center gap-3", lost && "text-(--btn-muted)")}>
              {side.mark && (
                <span
                  aria-hidden
                  className={cn("grid size-7 shrink-0 place-items-center overflow-hidden", lost && "opacity-60")}
                >
                  {side.mark}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-medium">
                {side.name}
                {winner === index && <span className="sr-only">, {say.won}</span>}
              </span>
              {state === "before" ? (
                <span className={cn("text-(--btn-muted)", fact)}>{side.record}</span>
              ) : (
                <span className="flex items-center text-2xl leading-none font-semibold tracking-[-0.03em] tabular-nums">
                  <Count value={side.score ?? 0} still={still} />
                  {/* The winner is marked, not only bright. */}
                  <span
                    aria-hidden
                    className={cn(
                      "ms-2 h-2.5 w-1.5 [clip-path:polygon(0_50%,100%_0,100%_100%)] rtl:-scale-x-100",
                      winner === index ? "bg-(--btn-tone)" : "bg-transparent",
                    )}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 text-start text-sm",
        href && "moves",
      )}
    >
      {href ? (
        <a
          href={href}
          aria-label={said}
          className={cn("block rounded-[inherit] text-inherit no-underline", lineInside)}
        >
          {head}
        </a>
      ) : (
        head
      )}
      {count > 0 && state !== "before" && (
        <div className="overflow-x-auto border-t border-(--btn-line) px-4 py-2.5">
          <table className={cn("w-full border-collapse text-end text-(--btn-muted)", fact)}>
            <thead>
              <tr>
                <th scope="col" className="p-0 text-start font-normal">
                  <span className="sr-only">Side</span>
                </th>
                {Array.from({ length: count }, (_, index) => (
                  <th key={index} scope="col" className="w-8 p-0 font-normal">
                    {periodNames?.[index] ?? index + 1}
                  </th>
                ))}
                <th scope="col" className="w-10 p-0 font-normal">
                  <span aria-hidden>T</span>
                  <span className="sr-only">{say.total}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sides.map((side, index) => (
                <tr key={index}>
                  <th scope="row" className="p-0 pt-1 text-start font-normal text-(--btn-text)">
                    {side.short ?? side.name}
                  </th>
                  {Array.from({ length: count }, (_, period) => (
                    <td key={period} className="p-0 pt-1">
                      {side.periods?.[period] ?? "–"}
                    </td>
                  ))}
                  <td className="p-0 pt-1 text-(--btn-text)">{side.score ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {foot}
    </div>
  );
}
