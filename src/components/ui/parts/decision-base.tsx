"use client";

import { Fragment, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { CheckIcon } from "./signs";

export type DecisionCriterion = {
  id: string;
  label: string;
  /** How much it counts beside the others. Left out, it is 1. */
  weight?: number;
};
export type DecisionOption = {
  id: string;
  label: string;
  hint?: ReactNode;
  /** What it got, by the id of the criterion. */
  scores: Readonly<Record<string, number>>;
  /** How sure the scores are, from 0 to 1. */
  confidence?: number;
};
export type Decision = "accept" | "reject" | "escalate";

export type DecisionBaseProps<Option extends DecisionOption = DecisionOption> = Omit<
  ComponentProps<"section">,
  "children" | "title"
> &
  Look & {
    /** What is decided. */
    title?: ReactNode;
    /** What can be chosen. */
    options?: readonly Option[];
    /** What they are measured by. */
    criteria?: readonly DecisionCriterion[];
    /** The highest score there is. */
    max?: number;
    /** The option that is picked, when you keep it yourself. */
    picked?: string;
    /** The option that is picked at the start. Left out, it is the best one. */
    defaultPicked?: string;
    /** Runs when another option is picked. */
    onPickedChange?: (id: string) => void;
    /** Runs when someone decides. Without it, there is only the table. */
    onDecide?: (decision: Decision, option: string) => void;
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  option: "Option",
  total: "Total",
  sure: "Sure",
  best: "Best",
  accept: "Accept",
  reject: "Reject all",
  escalate: "Ask someone else",
  accepted: "Accepted",
  rejected: "Rejected",
  escalated: "Passed on",
};
/** The scores put together, each as much as it counts. */
export const totalOf = ({ scores }: DecisionOption, criteria: readonly DecisionCriterion[]) => {
  const all = criteria.reduce((sum, { weight = 1 }) => sum + weight, 0);
  return all === 0 ? 0 : criteria.reduce((sum, { id, weight = 1 }) => sum + (scores[id] ?? 0) * weight, 0) / all;
};

export function DecisionBase<Option extends DecisionOption = DecisionOption>({
  title = "Options",
  options = [],
  criteria = [],
  max = 10,
  picked,
  defaultPicked,
  onPickedChange,
  onDecide,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  cell,
  under,
  ...props
}: DecisionBaseProps<Option> & {
  /** Stands under the name of a criterion. */
  head?: (criterion: DecisionCriterion) => ReactNode;
  /** Draws a score. */
  cell?: (option: Option, criterion: DecisionCriterion, score: ReactNode) => ReactNode;
  /** A row under an option. */
  under?: (option: Option) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const totals = options.map((option) => totalOf(option, criteria));
  const best = options[totals.indexOf(Math.max(...totals))]?.id;
  const [own, setOwn] = useKept<string | undefined>(
    picked,
    defaultPicked,
    (id) => id !== undefined && onPickedChange?.(id),
  );
  const [made, setMade] = useState<Decision | null>(null);
  const chosen = own ?? best;
  const decide = (decision: Decision) => {
    if (chosen === undefined) return;
    setMade(decision);
    onDecide?.(decision, chosen);
  };
  const name = options.find(({ id }) => id === chosen)?.label ?? "";
  const done =
    made && (made === "accept" ? `${say.accepted}: ${name}` : made === "reject" ? say.rejected : say.escalated);
  const wide = criteria.length + 3;
  return (
    <section
      aria-label={typeof title === "string" ? title : "Options"}
      {...props}
      {...dress({ ...looks, className, style }, panel, "w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <h3 className="px-5 pt-5 pb-3 text-base font-semibold tracking-[-0.01em]">{title}</h3>
      <div
        role="region"
        aria-label="Scores"
        tabIndex={0}
        className={cn("overflow-x-auto [contain:inline-size] [scrollbar-width:thin]", lineInside)}
      >
        <table
          className="w-full border-collapse"
          onKeyDown={(event) => {
            if (!(event.target as HTMLElement).matches("[role=radio]") || made) return;
            const next = rove(event);
            if (next) setOwn(next);
          }}
        >
          <thead>
            <tr className="align-bottom text-[0.8125rem] text-(--btn-muted)">
              <th scope="col" className="py-2 ps-5 pe-3 text-start font-normal">
                {say.option}
              </th>
              {criteria.map((criterion) => (
                <th key={criterion.id} scope="col" className="px-3 py-2 text-end font-normal whitespace-nowrap">
                  {criterion.label}
                  {head
                    ? head(criterion)
                    : (criterion.weight ?? 1) !== 1 && (
                        <span className={cn("block text-[0.75rem]", fact)}>×{criterion.weight}</span>
                      )}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-end font-normal">
                {say.total}
              </th>
              <th scope="col" className="py-2 ps-3 pe-5 text-end font-normal">
                {say.sure}
              </th>
            </tr>
          </thead>
          <tbody>
            {options.map((option, index) => {
              const on = option.id === chosen;
              return (
                <Fragment key={option.id}>
                  <tr
                    className={cn(
                      "border-t border-(--btn-line) transition-colors duration-150",
                      on && "bg-(--btn-soft)",
                    )}
                  >
                    <th scope="row" className="min-w-44 py-3 ps-5 pe-3 text-start font-normal">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        data-item={option.id}
                        tabIndex={on ? 0 : -1}
                        disabled={made !== null}
                        onClick={() => setOwn(option.id)}
                        className={cn(
                          "flex w-full items-start gap-2.5 rounded-[min(0.375rem,var(--btn-corner))] text-start not-disabled:cursor-pointer",
                          lineInside,
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                            on ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)" : "border-(--btn-faint)",
                          )}
                        >
                          {on && <span className="size-1.5 rounded-full bg-current" />}
                        </span>
                        <span>
                          <span className="font-medium">{option.label}</span>
                          {option.id === best && options.length > 1 && (
                            <span className="ms-2 rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-on-soft) px-1.5 py-0.5 text-[0.75rem]">
                              {say.best}
                            </span>
                          )}
                          {option.hint && (
                            <span className="mt-0.5 block text-[0.8125rem] text-pretty text-(--btn-muted)">
                              {option.hint}
                            </span>
                          )}
                        </span>
                      </button>
                    </th>
                    {criteria.map((criterion) => {
                      const score = option.scores[criterion.id];
                      const drawn =
                        score === undefined ? (
                          <span className="text-(--btn-muted)">
                            –<span className="sr-only">No score</span>
                          </span>
                        ) : (
                          <span>
                            {score}
                            <span className="sr-only"> of {max}</span>
                          </span>
                        );
                      return (
                        <td key={criterion.id} className={cn("px-3 py-3 text-end", fact)}>
                          {cell ? cell(option, criterion, drawn) : drawn}
                        </td>
                      );
                    })}
                    <td className={cn("px-3 py-3 text-end font-medium", fact)}>{totals[index].toFixed(1)}</td>
                    <td className={cn("py-3 ps-3 pe-5 text-end text-(--btn-muted)", fact)}>
                      {option.confidence === undefined ? "–" : `${Math.round(option.confidence * 100)}%`}
                    </td>
                  </tr>
                  {under && (
                    <tr>
                      <td colSpan={wide} className="p-0">
                        {under(option)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {options.length === 0 && (
              <tr className="border-t border-(--btn-line)">
                <td colSpan={wide} className="px-5 py-8 text-center text-(--btn-muted)">
                  There is nothing to choose from yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {onDecide && options.length > 0 && (
        <div className="flex min-h-14 flex-wrap items-center gap-2 border-t border-(--btn-line) p-3">
          {done ? (
            <p role="status" className="flex items-center gap-2 px-2 font-medium">
              {made === "accept" && <CheckIcon size="1rem" />}
              {done}
            </p>
          ) : (
            <>
              <Button {...looks} size="small" variant="quiet" onClick={() => decide("escalate")}>
                {say.escalate}
              </Button>
              <span className="ms-auto flex flex-wrap gap-2">
                <Button {...looks} size="small" variant="soft" onClick={() => decide("reject")}>
                  {say.reject}
                </Button>
                <Button {...looks} size="small" onClick={() => decide("accept")}>
                  {say.accept} {name}
                </Button>
              </span>
            </>
          )}
        </div>
      )}
    </section>
  );
}
