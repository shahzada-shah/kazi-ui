"use client";

import type { ComponentProps, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line } from "./button-parts";
import { dress, panel } from "./dress";
import { readLogic, type Logic } from "./logic";
import { Sideways } from "./sideways";

export type TruthOutput = {
  /** What it is called. */
  name: string;
  /** When it is on, such as `A AND NOT B`. */
  when: string;
};
export type TruthBaseProps = Omit<ComponentProps<"div">, "children" | "onChange"> &
  Look & {
    /** What comes out, each with its logic. */
    outputs?: readonly TruthOutput[];
    /** What goes in, in the order of the columns. Left out, it is what the logic names. */
    inputs?: readonly string[];
    /** What it is, for screen readers. */
    label?: string;
    /** The inputs that are on, when you keep that yourself. Their row is marked. */
    on?: readonly string[];
    /** The inputs that are on at the start. */
    defaultOn?: readonly string[];
    /** Runs with the inputs that are on, after a press on one. */
    onOnChange?: (on: string[]) => void;
    /** Shows ones and zeros, or words. */
    write?: (on: boolean) => ReactNode;
  };

const NONE: readonly TruthOutput[] = [];
/** More make a table nobody reads. */
const MOST = 6;
export type TruthRead = { names: string[]; read: (TruthOutput & { logic: Logic | null })[]; rows: boolean[][] };

/** All that goes in, and every way it can be. */
export function readTable(outputs: readonly TruthOutput[], inputs?: readonly string[]): TruthRead {
  const read = outputs.map((each) => ({ ...each, logic: readLogic(each.when) }));
  const names = [...new Set([...(inputs ?? []), ...read.flatMap(({ logic }) => logic?.inputs ?? [])])].slice(0, MOST);
  const rows = Array.from({ length: names.length ? 2 ** names.length : 0 }, (_, row) =>
    names.map((_, place) => Boolean((row >> (names.length - 1 - place)) & 1)),
  );
  return { names, read, rows };
}
export const asRecord = (names: readonly string[], row: readonly boolean[]) =>
  Object.fromEntries(names.map((name, index) => [name, row[index]]));

export function TruthBase({
  outputs = NONE,
  inputs,
  label = "Truth table",
  on,
  defaultOn = [],
  onOnChange,
  write = (value) => (value ? "1" : "0"),
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  foot,
  ...props
}: TruthBaseProps & { foot?: (table: TruthRead) => ReactNode }) {
  const [kept, keep] = useKept<readonly string[]>(on, defaultOn, (next) => onOnChange?.([...next]));
  const table = readTable(outputs, inputs);
  const { names, read, rows } = table;
  const at = names.reduce((sum, name) => sum * 2 + (kept.includes(name) ? 1 : 0), 0);
  const cell = "px-3 py-1.5 text-center";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      {/* It scrolls sideways where there is no room, also with the arrow keys. */}
      <Sideways label={label}>
        <table aria-label={label} className="w-full border-collapse">
          <thead>
            <tr className="border-b border-(--btn-line)">
              {names.map((name) => {
                const isOn = kept.includes(name);
                return (
                  <th key={name} scope="col" className="px-1 py-2 font-medium">
                    <button
                      type="button"
                      aria-pressed={isOn}
                      onClick={() => keep(isOn ? kept.filter((each) => each !== name) : [...kept, name])}
                      className={cn(
                        "min-w-9 cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] px-2 py-1 transition-colors duration-150",
                        isOn
                          ? "bg-(--btn-live-solid) text-(--btn-live-on)"
                          : "bg-(--btn-soft) text-(--btn-text) hover:bg-(--btn-soft-hover)",
                        line,
                      )}
                    >
                      {name}
                    </button>
                  </th>
                );
              })}
              {read.map(({ name, when }, index) => (
                <th
                  key={name}
                  scope="col"
                  className={cn(cell, "py-2 font-medium", index === 0 && "border-s border-(--btn-line)")}
                >
                  {name}
                  <span className={cn("block font-normal text-(--btn-muted)", fact, "text-[0.75rem]")}>{when}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const current = index === at;
              return (
                <tr
                  key={index}
                  aria-current={current ? "true" : undefined}
                  className={cn("transition-colors duration-150", current && "bg-(--btn-soft-hover)")}
                >
                  {row.map((value, place) => (
                    <td key={place} className={cn(cell, fact, "text-[0.8125rem]", !value && "text-(--btn-muted)")}>
                      {write(value)}
                    </td>
                  ))}
                  {read.map(({ name, logic }, place) => {
                    const value = logic?.at(asRecord(names, row));
                    return (
                      <td
                        key={name}
                        className={cn(
                          cell,
                          fact,
                          "text-[0.8125rem]",
                          value ? "font-semibold" : "text-(--btn-muted)",
                          place === 0 && "border-s border-(--btn-line)",
                        )}
                      >
                        {value === undefined ? "?" : write(value)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-10 text-center text-(--btn-muted)">No logic to show</p>}
      </Sideways>
      {read.some(({ logic }) => !logic) && (
        <p className="border-t border-(--btn-line) px-4 py-3 text-[0.8125rem] text-(--btn-red)">
          Cannot read:{" "}
          {read
            .filter(({ logic }) => !logic)
            .map(({ name }) => name)
            .join(", ")}
        </p>
      )}
      {foot?.(table)}
    </div>
  );
}
