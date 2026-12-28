"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "../avatar";
import { Progress } from "../progress";
import { fact, lineInside, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, type SettingCardProps } from "./setting-parts";
import { ChevronRightIcon } from "./signs";

export type KeyResult = {
  id: string;
  label: string;
  /** Where it stands now. */
  value: number;
  /** Where it should come to. */
  target: number;
  /** Where it began. */
  start?: number;
  /** What it is counted in, such as "%" or "boats". */
  unit?: string;
};
export type Objective<Result extends KeyResult = KeyResult> = {
  id: string;
  title: string;
  /** Who looks after it. */
  owner?: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** Until when, in your words. */
  due?: string;
  results?: readonly Result[];
};
export type GoalsBaseProps<Result extends KeyResult = KeyResult> = SettingCardProps & {
  /** What you want to reach, with how you know that you did. */
  objectives?: readonly Objective<Result>[];
  /** The ids that are open at the start. Left out, all of them are. */
  defaultOpen?: readonly string[];
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
/** How far a result has come, from 0 to 1. It may count down as well as up. */
export const reached = ({ value, target, start = 0 }: KeyResult) =>
  target === start ? Number(value >= target) : Math.min(1, Math.max(0, (value - start) / (target - start)));
export const wayOf = (results: readonly KeyResult[]) =>
  results.length ? results.reduce((sum, result) => sum + reached(result), 0) / results.length : 0;
const number = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const amount = (value: number, unit = "") =>
  unit === "%"
    ? `${number(value)}%`
    : /^\p{Sc}$/u.test(unit)
      ? `${unit}${number(value)}`
      : `${number(value)}${unit && ` ${unit}`}`;

export function GoalsBase<Result extends KeyResult = KeyResult>({
  title = "Goals",
  objectives = NOTHING,
  defaultOpen,
  empty = "No goals yet",
  note,
  under,
  headEnd,
  ...props
}: GoalsBaseProps<Result> & {
  /** Stands after the numbers of a result. */
  note?: (result: Result) => ReactNode;
  /** Stands under a result. */
  under?: (result: Result, objective: Objective<Result>) => ReactNode;
  /** Stands beside the owner of an objective. */
  headEnd?: (objective: Objective<Result>) => ReactNode;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [open, setOpen] = useState<readonly string[]>(() => defaultOpen ?? objectives.map((each) => each.id));
  return (
    <SettingCard {...props} title={title} name="Goals">
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {objectives.map((objective) => {
          const { results = NOTHING, owner, avatar, due } = objective;
          const opened = open.includes(objective.id);
          const far = Math.round(wayOf(results) * 100);
          return (
            <li key={objective.id} className="border-t border-(--btn-line)">
              <button
                type="button"
                aria-expanded={opened}
                aria-controls={`${id}-${objective.id}`}
                onClick={() => setOpen(opened ? open.filter((one) => one !== objective.id) : [...open, objective.id])}
                className={cn(
                  "flex w-full items-start gap-2.5 px-(--in) py-3.5 text-start transition-colors duration-150 hover:bg-(--btn-soft)",
                  lineInside,
                )}
              >
                <ChevronRightIcon
                  aria-hidden
                  size={16}
                  className={cn(
                    "mt-0.5 shrink-0 text-(--btn-muted)",
                    opened ? "rotate-90" : "rtl:rotate-180",
                    !still && "transition-transform duration-200",
                  )}
                />
                <span className="grid min-w-0 flex-1 gap-1.5">
                  <span className="font-medium text-pretty">{objective.title}</span>
                  {(owner || due || headEnd) && (
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-(--btn-muted)">
                      {owner && (
                        <span className="inline-flex items-center gap-1.5">
                          <Avatar {...looks} aria-hidden name={owner} src={avatar} size={18} />
                          {owner}
                        </span>
                      )}
                      {due && <span>{due}</span>}
                      {headEnd?.(objective)}
                    </span>
                  )}
                </span>
                <span className={cn("shrink-0 pt-0.5 text-[0.8125rem]!", fact)}>{far}%</span>
              </button>
              <Reveal id={`${id}-${objective.id}`} open={opened} still={still}>
                <ul
                  ref={onScreen}
                  aria-label={`Results of ${objective.title}`}
                  className="kazi-list m-0 grid list-none gap-4 px-(--in) pt-1 pb-5 ps-[calc(var(--in)+1.625rem)]"
                >
                  {results.map((result) => (
                    <li key={result.id} className="grid gap-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="text-pretty">{result.label}</span>
                        <span className="flex items-center gap-3 text-[0.8125rem] text-(--btn-muted)">
                          {note?.(result)}
                          <span className={fact}>
                            <span className="text-(--btn-text)">{amount(result.value, result.unit)}</span> of{" "}
                            {amount(result.target, result.unit)}
                          </span>
                        </span>
                      </div>
                      <Progress
                        {...looks}
                        size="small"
                        aria-label={result.label}
                        shows="none"
                        value={reached(result)}
                      />
                      {under?.(result, objective)}
                    </li>
                  ))}
                  {results.length === 0 && (
                    <li className="text-[0.8125rem] text-(--btn-muted)">
                      Nothing says yet how you know that you are there.
                    </li>
                  )}
                </ul>
              </Reveal>
            </li>
          );
        })}
      </ul>
      {objectives.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
