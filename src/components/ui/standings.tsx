"use client";

import { Fragment, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, lineInside } from "./parts/button-parts";
import { dress } from "./parts/dress";

export type StandingsRow = {
  id: string;
  name: string;
  /** Its mark: a logo or a flag. */
  mark?: ReactNode;
  won: number;
  lost: number;
  drawn?: number;
  /** What it is ranked by. Left out, it is the share of games won. */
  points?: number;
  /** How the last games went, the newest at the end. */
  form?: readonly ("won" | "lost" | "drawn")[];
};
export type StandingsProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The teams, in any order. */
    rows?: readonly StandingsRow[];
    /** What it ranks, such as `Eastern division`. */
    label?: string;
    /** Draws a line under this many, such as who goes on to the finals. */
    cut?: number;
    /** What the line means. */
    cutLabel?: string;
    /** The one to mark, such as the team someone follows. */
    me?: string;
    /** What the columns are called. */
    labels?: Partial<typeof words>;
    /** What it says without teams. */
    empty?: ReactNode;
  };

const words = { team: "Team", won: "W", drawn: "D", lost: "L", points: "Pts", share: "Pct", form: "Last games" };
const long = { won: "Won", drawn: "Drawn", lost: "Lost", points: "Points", share: "Share of games won" };
const NONE: readonly StandingsRow[] = [];
const share = ({ won, lost, drawn = 0 }: StandingsRow) => (won + drawn / 2) / (won + lost + drawn || 1);

export function Standings({
  rows = NONE,
  label = "Standings",
  cut,
  cutLabel,
  me,
  labels,
  empty = "No games yet",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: StandingsProps) {
  const say = { ...words, ...labels };
  const points = rows.some((row) => row.points !== undefined);
  const drawn = rows.some((row) => row.drawn !== undefined);
  const form = rows.some((row) => row.form?.length);
  const by = (row: StandingsRow) => (points ? (row.points ?? 0) : share(row));
  const sorted = [...rows].sort((a, b) => by(b) - by(a) || share(b) - share(a) || b.won - a.won);
  const columns = ["won", ...(drawn ? ["drawn"] : []), "lost", points ? "points" : "share"] as (keyof typeof long)[];
  const cell = "px-2 py-0 text-end";
  return (
    <div
      // It scrolls sideways where there is no room, also with the arrow keys.
      tabIndex={0}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 overflow-x-auto text-start text-sm outline-none",
        lineInside,
      )}
    >
      {rows.length === 0 ? (
        <p className="p-10 text-center text-(--btn-muted)">{empty}</p>
      ) : (
        <table className="w-full border-collapse">
          <caption className="pb-3 text-start font-medium">{label}</caption>
          <thead className="text-[0.8125rem] text-(--btn-muted)">
            <tr>
              <th scope="col" className="w-8 p-0 pb-2 text-start font-normal">
                <span className="sr-only">Place</span>
              </th>
              <th scope="col" className="p-0 pb-2 text-start font-normal">
                {say.team}
              </th>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  abbr={long[column]}
                  title={long[column]}
                  className={cn(cell, "pb-2 font-normal")}
                >
                  {say[column]}
                </th>
              ))}
              {form && (
                <th scope="col" className="hidden p-0 ps-4 pb-2 text-end font-normal sm:table-cell">
                  {say.form}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, index) => (
              <Fragment key={row.id}>
                <tr className={cn("h-10 border-t border-(--btn-line)", row.id === me && "bg-(--btn-soft)")}>
                  <td className={cn("p-0 ps-2 text-(--btn-muted)", fact)}>{index + 1}</td>
                  <th scope="row" className="max-w-0 p-0 text-start font-normal">
                    <span className="flex items-center gap-2.5">
                      {row.mark && (
                        <span aria-hidden className="grid size-5 shrink-0 place-items-center overflow-hidden">
                          {row.mark}
                        </span>
                      )}
                      <span className={cn("truncate", row.id === me && "font-medium")}>{row.name}</span>
                    </span>
                  </th>
                  {columns.map((column) => (
                    <td
                      key={column}
                      className={cn(
                        cell,
                        "w-12",
                        fact,
                        "text-[0.9em]",
                        column === "points" || column === "share" ? "font-medium" : "text-(--btn-muted)",
                      )}
                    >
                      {column === "share" ? share(row).toFixed(3).replace(/^0/, "") : (row[column] ?? 0)}
                    </td>
                  ))}
                  {form && (
                    <td className="hidden p-0 ps-4 pe-2 sm:table-cell">
                      <span className="flex items-center justify-end gap-1">
                        <span className="sr-only">{row.form?.join(", ")}</span>
                        {/* Up for a win and down for a loss, so nobody needs a color. */}
                        {row.form?.map((game, at) => (
                          <span
                            key={at}
                            aria-hidden
                            className={cn(
                              "h-1.5 w-1 rounded-[1px]",
                              game === "won"
                                ? "-translate-y-1 bg-(--btn-live)"
                                : game === "lost"
                                  ? "translate-y-1 bg-(--btn-faint)"
                                  : "h-0.5 bg-(--btn-muted)",
                            )}
                          />
                        ))}
                      </span>
                    </td>
                  )}
                </tr>
                {cut === index + 1 && index < sorted.length - 1 && (
                  <tr>
                    <td
                      colSpan={columns.length + (form ? 3 : 2)}
                      className="border-t-2 border-(--btn-muted) p-0 py-1 text-xs text-(--btn-muted)"
                    >
                      {cutLabel ?? <span className="sr-only">Cut</span>}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
