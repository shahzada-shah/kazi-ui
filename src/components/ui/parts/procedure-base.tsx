"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { fact } from "./button-parts";
import { SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { CheckIcon } from "./signs";

export type ProcedureNeed = {
  /** What is looked at, such as `Line pressure`. */
  label: string;
  /** What it reads now. */
  value?: ReactNode;
  /** What it has to be, such as `under 0.5 bar`. */
  target?: string;
  /** Whether it is. The next step waits for it. */
  met: boolean;
};
export type ProcedureStep = {
  id: string;
  title: string;
  /** What to do. */
  detail?: ReactNode;
  /** What has to be true before the next step. */
  needs?: readonly ProcedureNeed[];
};
export type ProcedureBaseProps = SettingCardProps & {
  /** The steps, in order. */
  steps?: readonly ProcedureStep[];
  /** The step it is at, from 0, when you keep it yourself. As many as there are steps is done. */
  at?: number;
  /** The step it starts at. */
  defaultAt?: number;
  /** Runs when it goes on or back. */
  onAtChange?: (at: number) => void;
  /** What it says after the last step. */
  done?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = { back: "Back", next: "Next step", finish: "Finish", waits: "Waits for", met: "Met", notMet: "Not yet" };
const NONE: readonly ProcedureStep[] = [];

export function ProcedureBase({
  steps = NONE,
  at,
  defaultAt = 0,
  onAtChange,
  done = "All steps are done",
  labels,
  title = "Procedure",
  accent,
  theme,
  motion,
  corners,
  parts,
  ...props
}: ProcedureBaseProps & {
  parts?: {
    /** Under what a step needs. */
    ask?: (step: ProcedureStep, index: number) => ReactNode;
    /** Holds the next step back. */
    holds?: (step: ProcedureStep) => boolean;
    /** Beside a step that is done. */
    mark?: (step: ProcedureStep) => ReactNode;
    /** Runs right before it goes on. */
    onNext?: (step: ProcedureStep) => void;
  };
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const [now, setNow] = useKept(at, defaultAt, onAtChange);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const step = steps[now];
  const open = step?.needs?.filter(({ met }) => !met) ?? [];
  const held = open.length > 0 || Boolean(step && parts?.holds?.(step));
  const go = (next: number) => {
    setNow(next);
    setSaid(
      steps[next]
        ? `Step ${next + 1} of ${steps.length}: ${steps[next].title}`
        : typeof done === "string"
          ? done
          : "Done",
    );
    // The button that was pressed is gone, so the focus goes on with the steps.
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>("[aria-current=step]")?.focus());
  };
  return (
    <SettingCard
      {...looks}
      description={
        steps.length === 0 ? "No steps yet" : now >= steps.length ? done : `Step ${now + 1} of ${steps.length}`
      }
      {...props}
      title={title}
      name="Procedure"
      said={said}
    >
      <ol ref={list} role="list" className="m-0 list-none p-0">
        {steps.map((each, index) => {
          const current = index === now;
          const over = index < now;
          return (
            <li
              key={each.id}
              aria-current={current ? "step" : undefined}
              tabIndex={current ? -1 : undefined}
              className={cn(settingRow, "flex gap-3 outline-none", !current && "py-2.5")}
            >
              <span
                aria-hidden
                className={cn(
                  "mt-px grid size-5 shrink-0 place-items-center rounded-full border",
                  fact,
                  "text-[0.6875rem]",
                  current
                    ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                    : over
                      ? "border-transparent text-(--btn-tone)"
                      : "border-(--btn-line) text-(--btn-muted)",
                )}
              >
                {over ? <CheckIcon size={14} weight="bold" /> : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className={cn("text-pretty", current ? "font-medium" : "text-(--btn-muted)")}>
                    {each.title}
                    {over && <span className="sr-only">, done</span>}
                  </span>
                  {over && parts?.mark?.(each)}
                </p>
                {current && (
                  <>
                    {each.detail && <div className="mt-1 text-pretty text-(--btn-muted)">{each.detail}</div>}
                    {each.needs && each.needs.length > 0 && (
                      <ul
                        ref={onScreen}
                        role="list"
                        aria-label={say.waits}
                        className="kazi-list mt-3 mb-0 grid list-none gap-2 p-0"
                      >
                        {each.needs.map(({ label, value, target, met }) => (
                          <li key={label} className="flex items-baseline gap-2.5 text-[0.8125rem]">
                            <span
                              aria-hidden
                              className={cn(
                                "grid size-3.5 shrink-0 translate-y-0.5 place-items-center rounded-[3px] border",
                                met
                                  ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                                  : "border-dashed border-(--btn-muted)",
                              )}
                            >
                              {met && <CheckIcon size={10} weight="bold" />}
                            </span>
                            <span className="min-w-0 flex-1 text-pretty">
                              {label}
                              {target && <span className="text-(--btn-muted)"> {target}</span>}
                              <span className="sr-only">, {met ? say.met : say.notMet}</span>
                            </span>
                            {value !== undefined && (
                              <span className={cn(fact, "text-[1em]", !met && "font-medium text-(--btn-text)")}>
                                {value}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {parts?.ask?.(each, index)}
                    <div className="mt-4 flex gap-2">
                      <Button
                        {...looks}
                        size="small"
                        disabled={held}
                        onClick={() => {
                          parts?.onNext?.(each);
                          go(index + 1);
                        }}
                      >
                        {index === steps.length - 1 ? say.finish : say.next}
                      </Button>
                      {index > 0 && (
                        <Button {...looks} size="small" variant="quiet" onClick={() => go(index - 1)}>
                          {say.back}
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </SettingCard>
  );
}
