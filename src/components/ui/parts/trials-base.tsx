"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { fact, line } from "./button-parts";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, CloseIcon } from "./signs";

export type EvaluationCase = {
  id: string;
  /** What was tried. */
  name: string;
  /** Whether it is right now. */
  passed: boolean;
  /** Whether it was right before. Left out, it was not tried then. */
  passedBefore?: boolean;
  /** Why it is not right. */
  reason?: string;
};
export type TrialKind = "regression" | "fix" | "fail" | "pass";
export type TrialsBaseProps<Case extends EvaluationCase = EvaluationCase> = SettingCardProps & {
  /** What was tried. */
  cases?: readonly Case[];
  /** What the new one is called. */
  name?: string;
  /** What it is compared with. */
  baseline?: string;
  /** Which ones show at the start. Left out, all of them do. */
  defaultKind?: TrialKind;
};

const NOTHING: readonly never[] = [];
export const kindOf = ({ passed, passedBefore }: EvaluationCase): TrialKind =>
  passed ? (passedBefore === false ? "fix" : "pass") : passedBefore ? "regression" : "fail";
const order: TrialKind[] = ["regression", "fix", "fail", "pass"];
const kinds = {
  regression: { many: "Got worse", one: "Got worse", Sign: ArrowDownIcon, tone: "text-(--btn-red)" },
  fix: { many: "Got better", one: "Got better", Sign: ArrowUpIcon, tone: "text-(--btn-green)" },
  fail: { many: "Still wrong", one: "Wrong", Sign: CloseIcon, tone: "text-(--btn-muted)" },
  pass: { many: "Right", one: "Right", Sign: CheckIcon, tone: "text-(--btn-muted)" },
};
const share = (part: number, all: number) => (all ? Math.round((part / all) * 100) : 0);

export function TrialsBase<Case extends EvaluationCase = EvaluationCase>({
  title = "Evaluation",
  cases = NOTHING,
  name = "New",
  baseline = "before",
  defaultKind,
  row,
  ...props
}: TrialsBaseProps<Case> & {
  /** Draws one in its own way. It gets what is drawn without it. */
  row?: (item: Case, face: ReactNode) => ReactNode;
}) {
  const [kind, setKind] = useState<TrialKind | null>(defaultKind ?? null);
  const right = cases.filter(({ passed }) => passed).length;
  const tried = cases.filter(({ passedBefore }) => passedBefore !== undefined);
  const way = share(right, cases.length) - share(tried.filter(({ passedBefore }) => passedBefore).length, tried.length);
  const shown = cases
    .filter((item) => !kind || kindOf(item) === kind)
    .sort((a, b) => order.indexOf(kindOf(a)) - order.indexOf(kindOf(b)));
  return (
    <SettingCard {...props} title={title} name="Evaluation" said={kind ? `${kinds[kind].many}: ${shown.length}` : ""}>
      {cases.length > 0 && (
        <div className={cn(settingRow, "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-4")}>
          <p className="grid gap-0.5">
            <span className="text-[0.8125rem] text-(--btn-muted)">{name}</span>
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-xl tracking-[-0.02em] tabular-nums">{share(right, cases.length)}%</span>
              <span className="text-[0.8125rem] text-(--btn-muted)">
                {right} of {cases.length} right
                {tried.length > 0 && (
                  <>
                    ,{" "}
                    {way === 0
                      ? `the same as ${baseline}`
                      : `${Math.abs(way)} points ${way > 0 ? "up from" : "down from"} ${baseline}`}
                  </>
                )}
              </span>
            </span>
          </p>
          <div role="group" aria-label="Show only" className="flex flex-wrap gap-1.5">
            {order.map((each) => {
              const many = cases.filter((item) => kindOf(item) === each).length;
              const { many: words, Sign, tone } = kinds[each];
              return (
                <button
                  key={each}
                  type="button"
                  aria-pressed={kind === each}
                  disabled={many === 0}
                  onClick={() => setKind(kind === each ? null : each)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-(--btn-corner) border px-3 text-[0.8125rem] transition-colors duration-150 disabled:opacity-45",
                    line,
                    kind === each
                      ? "border-(--btn-live) bg-(--btn-soft)"
                      : "border-(--btn-line) enabled:hover:border-(--btn-faint)",
                  )}
                >
                  <Sign aria-hidden size={14} className={tone} />
                  {words}
                  <span className={cn("text-(--btn-muted)", fact)}>{many}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <ul
        ref={onScreen}
        aria-label="What was tried"
        className="kazi-list m-0 max-h-96 list-none overflow-y-auto border-t border-(--btn-line) p-0 [scrollbar-width:thin]"
      >
        {shown.map((item) => {
          const { one, Sign, tone } = kinds[kindOf(item)];
          const face = (
            <span className="flex min-w-0 flex-1 items-start gap-2.5">
              <Sign aria-hidden size={16} className={cn("mt-0.5 shrink-0", tone)} />
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-pretty">{item.name}</span>
                {item.reason && !item.passed && (
                  <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{item.reason}</span>
                )}
              </span>
              <span className={cn("shrink-0 text-[0.8125rem]", tone)}>{one}</span>
            </span>
          );
          return (
            <li key={item.id} className="border-t border-(--btn-line) first:border-0">
              {row ? row(item, face) : <div className="flex px-(--in) py-2.5">{face}</div>}
            </li>
          );
        })}
      </ul>
      {cases.length === 0 && <Nothing>Nothing was tried yet</Nothing>}
    </SettingCard>
  );
}
