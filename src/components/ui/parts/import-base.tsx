"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { FileInput } from "../file-input";
import { Stepper } from "../stepper";
import { fact, useStill } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { readCsv } from "./csv";
import { SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { ArrowRightIcon, CheckIcon } from "./signs";

export type ImportColumn = {
  id: string;
  label: string;
  /** Nothing can be imported without it. */
  required?: boolean;
  /** Says what is wrong with a value, or nothing when it is fine. */
  check?: (value: string) => string | undefined | false;
};
export type ImportRow = Readonly<Record<string, string>>;
export type ImportBaseProps<Column extends ImportColumn = ImportColumn> = SettingCardProps & {
  /** What your app wants to know of each row. */
  columns?: readonly Column[];
  /** Runs with the rows that are fine. With a promise it waits, and says so when that fails. */
  onImport?: (rows: readonly ImportRow[]) => void | Promise<unknown>;
  /** What one row is, and what several are. */
  noun?: readonly [string, string];
  /** What it says once all is in. */
  done?: ReactNode;
};
/** Something wrong in one place: which row of the file, and what. */
export type ImportProblem<Column extends ImportColumn = ImportColumn> = {
  row: number;
  column: Column;
  value: string;
  words: string;
};

const NOTHING: readonly never[] = [];
const steps = ["Upload", "Match", "Check", "Import"];
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function ImportBase<Column extends ImportColumn = ImportColumn>({
  title = "Import a file",
  columns = NOTHING,
  onImport,
  noun = ["row", "rows"],
  done,
  match,
  matchNote,
  fix,
  ...props
}: ImportBaseProps<Column> & {
  /** Finds the column of the file that fits, when no name is the same. */
  match?: (column: Column, head: readonly string[], rows: readonly (readonly string[])[]) => number;
  /** Stands under a column that `match` found. */
  matchNote?: ReactNode;
  /** Draws a value that is wrong. */
  fix?: (problem: ImportProblem<Column>, change: (value: string) => void, looks: Look) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [step, setStep] = useState(0);
  const [table, setTable] = useState<readonly (readonly string[])[]>(NOTHING);
  const [from, setFrom] = useState<Readonly<Record<string, number>>>({});
  const [found, setFound] = useState<readonly string[]>(NOTHING);
  const [wrong, setWrong] = useState("");
  const [finished, setFinished] = useState(0);
  const { busy, failed, ask, clear } = useAsk();
  const body = useRef<HTMLDivElement>(null);
  const [head = NOTHING, ...rows] = table;
  const count = (many: number) => (
    <>
      <span className={fact}>{many.toLocaleString("en-US")}</span> {noun[many === 1 ? 0 : 1]}
    </>
  );

  const go = (next: number) => {
    setStep(next);
    clear();
    requestAnimationFrame(() => body.current?.focus({ preventScroll: true }));
  };
  const read = async (file: File | null) => {
    setWrong("");
    setTable(NOTHING);
    if (!file) return;
    try {
      const next = readCsv(await file.text());
      if (next.length < 2) return setWrong("There are no rows in this file.");
      const [names, ...others] = next;
      const places: Record<string, number> = {};
      const guessed: string[] = [];
      for (const column of columns) {
        const exact = names.findIndex((name) => same(name, column.label) || same(name, column.id));
        places[column.id] = exact >= 0 ? exact : (match?.(column, names, others) ?? -1);
        if (exact < 0 && places[column.id] >= 0) guessed.push(column.id);
      }
      setTable(next);
      setFrom(places);
      setFound(guessed);
      go(1);
    } catch {
      setWrong("This file could not be read.");
    }
  };
  const at = (column: Column) => from[column.id] ?? -1;
  const missing = columns.filter((column) => column.required && at(column) < 0);
  const used = columns.filter((column) => at(column) >= 0);
  const problems =
    step < 2
      ? []
      : rows.flatMap((row, index) =>
          used.flatMap((column): ImportProblem<Column>[] => {
            const value = row[at(column)] ?? "";
            const words = !value ? column.required && "It is empty." : column.check?.(value);
            return words ? [{ row: index, column, value, words }] : [];
          }),
        );
  const bad = new Set(problems.map(({ row }) => row));
  const good = rows.filter((_, index) => !bad.has(index));
  const change = (row: number, column: Column, value: string) =>
    setTable(
      table.map((cells, index) =>
        index === row + 1 ? head.map((_, place) => (place === at(column) ? value : (cells[place] ?? ""))) : cells,
      ),
    );
  const send = () =>
    void ask<unknown>(
      () => onImport?.(good.map((row) => Object.fromEntries(used.map((column) => [column.id, row[at(column)] ?? ""])))),
      () => {
        setFinished(good.length);
        go(4);
      },
    );
  return (
    <SettingCard
      {...props}
      title={title}
      name="Import"
      foot={
        step > 0 &&
        step < 4 && (
          <>
            <span role="status" className="me-auto text-[0.8125rem] text-(--btn-red)">
              {failed ? "That did not work. Try again." : ""}
            </span>
            <Button {...looks} size="small" variant="quiet" disabled={busy} onClick={() => go(step - 1)}>
              Back
            </Button>
            {step === 1 && (
              <Button
                {...looks}
                size="small"
                disabled={missing.length > 0 && `Choose a column for ${missing.map(({ label }) => label).join(", ")}.`}
                onClick={() => go(2)}
              >
                Go on
              </Button>
            )}
            {step === 2 && (
              <Button {...looks} size="small" disabled={good.length === 0} onClick={() => go(3)}>
                {bad.size ? `Leave out ${bad.size}` : "Go on"}
              </Button>
            )}
            {step === 3 && (
              <Button {...looks} size="small" busy={busy} onClick={send}>
                Import
              </Button>
            )}
          </>
        )
      }
    >
      <div className={cn(settingRow, "py-3")}>
        <Stepper {...looks} size="small" steps={steps} value={step} />
      </div>
      <div
        ref={body}
        tabIndex={-1}
        role="group"
        aria-label={steps[step] ?? "Done"}
        key={step}
        className={cn(
          "border-t border-(--btn-line) outline-none",
          !still &&
            step > 0 &&
            "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-x-2 starting:opacity-0",
        )}
      >
        {step === 0 && (
          <div className="grid gap-3 px-(--in) py-5">
            <FileInput
              {...looks}
              accept=".csv,.tsv,text/csv"
              label="Your file"
              placeholder="Choose a CSV file"
              hint={`The first line has the names. ${
                columns.some(({ required }) => required)
                  ? `Needed: ${columns
                      .filter(({ required }) => required)
                      .map(({ label }) => label)
                      .join(", ")}.`
                  : ""
              }`}
              error={wrong || undefined}
              onValueChange={(file) => void read(file)}
            />
          </div>
        )}
        {step === 1 && (
          <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
            {columns.map((column) => {
              const place = at(column);
              const example = rows.find((row) => row[place])?.[place];
              return (
                <li
                  key={column.id}
                  className={cn(
                    settingRow,
                    "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 py-2.5 first:border-0",
                  )}
                >
                  <span className="grid justify-items-start">
                    <ChoiceMenu
                      looks={looks}
                      label={`Column for ${column.label}`}
                      variant="outline"
                      align="start"
                      value={String(place)}
                      choices={[
                        ...head.map((name, index) => ({ value: String(index), label: name || `Column ${index + 1}` })),
                        { value: "-1", label: "None" },
                      ]}
                      onChoose={(next) => {
                        setFrom({ ...from, [column.id]: Number(next) });
                        setFound(found.filter((id) => id !== column.id));
                      }}
                    />
                  </span>
                  <ArrowRightIcon aria-hidden size={14} className="text-(--btn-muted) rtl:rotate-180" />
                  <span className="grid min-w-0">
                    <span className="truncate font-medium">
                      {column.label}
                      {column.required && <span className="font-normal text-(--btn-muted)">, needed</span>}
                    </span>
                    <span className="truncate text-[0.8125rem] text-(--btn-muted)">
                      {found.includes(column.id) && matchNote ? <>{matchNote} </> : null}
                      {example ? `Such as ${example}` : place < 0 ? "Left out" : "Empty"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {step === 2 && (
          <>
            <p role="status" className="px-(--in) py-3.5">
              {count(good.length)} {good.length === 1 ? "is" : "are"} fine.
              {bad.size > 0 && (
                <>
                  {" "}
                  {count(bad.size)} {bad.size === 1 ? "is" : "are"} not.
                </>
              )}
            </p>
            {problems.length > 0 && (
              <div className="max-h-72 overflow-auto [contain:inline-size] [scrollbar-width:thin]">
                <table className="w-full border-collapse text-[0.8125rem]">
                  <thead>
                    <tr className="text-(--btn-muted)">
                      {["Row", "Column", "Value", "What is wrong"].map((word, index) => (
                        <th
                          key={word}
                          scope="col"
                          className={cn(
                            "h-9 px-3 text-start font-normal whitespace-nowrap first:ps-(--in) last:pe-(--in)",
                            index === 0 && "w-px",
                          )}
                        >
                          {word}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* More than this nobody mends by hand. */}
                    {problems.slice(0, 100).map((problem) => (
                      <tr key={`${problem.row}-${problem.column.id}`} className="border-t border-(--btn-line)">
                        <td className={cn("px-3 py-2 ps-(--in) text-(--btn-muted)", fact)}>{problem.row + 2}</td>
                        <th scope="row" className="px-3 py-2 text-start font-normal whitespace-nowrap">
                          {problem.column.label}
                        </th>
                        <td className="px-3 py-2">
                          {fix?.(problem, (value) => change(problem.row, problem.column, value), looks) ?? (
                            <span className="font-mono break-all">{problem.value || "–"}</span>
                          )}
                        </td>
                        <td className="min-w-32 px-3 py-2 pe-(--in) text-(--btn-red)">{problem.words}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
        {step === 3 && (
          <p className="px-(--in) py-6 leading-normal text-pretty">
            {count(good.length)} will be added, with {used.map(({ label }) => label.toLowerCase()).join(", ")}.
            {bad.size > 0 && (
              <span className="text-(--btn-muted)">
                {" "}
                {count(bad.size)} {bad.size === 1 ? "stays" : "stay"} out.
              </span>
            )}
          </p>
        )}
        {step === 4 && (
          <div className="grid justify-items-center gap-3 px-(--in) py-8 text-center">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-(--btn-live-solid) text-(--btn-live-on)"
            >
              <CheckIcon size={16} />
            </span>
            <p role="status">
              {done ?? (
                <>
                  {count(finished)} {finished === 1 ? "is" : "are"} in.
                </>
              )}
            </p>
            <Button
              {...looks}
              size="small"
              variant="soft"
              onClick={() => {
                setTable(NOTHING);
                go(0);
              }}
            >
              Import another file
            </Button>
          </div>
        )}
      </div>
    </SettingCard>
  );
}
