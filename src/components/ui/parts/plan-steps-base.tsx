"use client";

import { autofill } from "@/lib/autofill";
import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { fact, line } from "./button-parts";
import { typed } from "./field-parts";
import { SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { CircleCheckIcon, PlusIcon, TrashIcon } from "./signs";
import { SortBase } from "./sort-base";

export type PlanStep = {
  id: string;
  /** What it will do, in one line. */
  text: string;
  /** A quieter line under it. */
  detail?: string;
};
export type StepsBaseProps<Step extends PlanStep = PlanStep> = SettingCardProps & {
  /** The steps in their order, when you keep them yourself. */
  steps?: readonly Step[];
  /** The steps at the start. */
  defaultSteps?: readonly Step[];
  /** Runs when a step is written, added, moved or taken away. */
  onStepsChange?: (steps: readonly Step[]) => void;
  /** Runs with the steps as they are now, once someone says yes. Give back a promise, and it waits. */
  onApprove?: (steps: readonly Step[]) => unknown;
  /** Runs when someone says no. Without it, there is no button for that. */
  onDecline?: () => void;
  /** It was approved, so it cannot be changed any more. */
  approved?: boolean;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  approve: "Approve",
  decline: "Not now",
  add: "Add a step",
  approved: "Approved",
  empty: "No steps yet",
  failed: "That did not work. Try again.",
};

export type StepsParts<Step extends PlanStep> = {
  /** In place of the text of a step, while nobody writes in it. */
  text?: (step: Step) => ReactNode;
  /** Under the text of a step. */
  under?: (step: Step) => ReactNode;
  /** Between the title and the steps. */
  head?: (steps: readonly Step[]) => ReactNode;
  /** Beside the buttons at the foot. */
  sum?: (steps: readonly Step[]) => ReactNode;
};

export function StepsBase<Step extends PlanStep>({
  steps,
  defaultSteps = [],
  onStepsChange,
  onApprove,
  onDecline,
  approved,
  labels,
  title = "Plan",
  accent,
  theme,
  motion,
  corners,
  parts,
  ...props
}: StepsBaseProps<Step> & { parts?: StepsParts<Step> }) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useKept<readonly Step[]>(steps, defaultSteps, onStepsChange);
  const [yes, setYes] = useState(false);
  const [writes, setWrites] = useState<{ id: string; text: string } | null>(null);
  const [fresh, setFresh] = useState("");
  const [said, setSaid] = useState("");
  const { busy, failed, ask } = useAsk();
  const done = approved ?? yes;
  // What had the focus is gone by then. If people were quicker and are somewhere else already, they stay there.
  const focus = (name: string) =>
    requestAnimationFrame(
      () => document.activeElement === document.body && document.getElementById(`${id}-${name}`)?.focus(),
    );
  const finish = (saves: boolean) => {
    const text = writes?.text.trim();
    if (saves && writes && text && text !== kept.find((step) => step.id === writes.id)?.text)
      setKept(kept.map((step) => (step.id === writes.id ? { ...step, text } : step)));
    setWrites(null);
  };
  const add = () => {
    const text = fresh.trim();
    if (!text) return;
    // A name of its own, also after others were taken away.
    let number = kept.length + 1;
    while (kept.some((step) => step.id === `new-${number}`)) number++;
    setKept([...kept, { id: `new-${number}`, text } as Step]);
    setSaid(`${text} added as step ${kept.length + 1}`);
    setFresh("");
  };
  const body = (step: Step) => (
    <span className="block py-0.5 leading-snug">
      {writes?.id === step.id ? (
        <input
          {...autofill()}
          id={`${id}-field`}
          aria-label={`Step ${kept.indexOf(step) + 1}`}
          value={writes.text}
          onChange={(event) => setWrites({ id: step.id, text: event.target.value })}
          onBlur={() => finish(true)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
            event.preventDefault();
            event.stopPropagation();
            finish(event.key === "Enter");
            focus(step.id);
          }}
          className={cn(typed, "w-full border-b border-(--btn-live) font-medium")}
        />
      ) : done ? (
        <span className="block font-medium text-pretty">{parts?.text?.(step) ?? step.text}</span>
      ) : (
        <button
          type="button"
          id={`${id}-${step.id}`}
          aria-label={`${step.text}, change`}
          onClick={() => {
            setWrites({ id: step.id, text: step.text });
            focus("field");
          }}
          className={cn(
            "block max-w-full cursor-text rounded-[2px] border-b border-transparent text-start font-medium text-pretty transition-colors duration-150 hover:border-(--btn-faint)",
            line,
          )}
        >
          {parts?.text?.(step) ?? step.text}
        </button>
      )}
      {step.detail && <span className="block text-[0.8125rem] text-pretty text-(--btn-muted)">{step.detail}</span>}
      {parts?.under?.(step)}
    </span>
  );
  return (
    <SettingCard
      {...looks}
      {...props}
      title={title}
      name="Plan"
      said={said}
      end={
        <span className={cn("text-(--btn-muted)", fact)}>
          {kept.length} {kept.length === 1 ? "step" : "steps"}
        </span>
      }
      foot={
        (onApprove || onDecline || done || parts?.sum) && (
          <>
            <span className="me-auto min-w-0 text-[0.8125rem] text-(--btn-muted)">
              {failed ? (
                <span role="alert" className="text-(--btn-red)">
                  {say.failed}
                </span>
              ) : (
                parts?.sum?.(kept)
              )}
            </span>
            {done ? (
              <span role="status" className="flex items-center gap-1.5 font-medium">
                <CircleCheckIcon className="size-4 text-(--btn-green)" />
                {say.approved}
              </span>
            ) : (
              <>
                {onDecline && (
                  <Button {...looks} size="small" variant="quiet" onClick={onDecline}>
                    {say.decline}
                  </Button>
                )}
                {onApprove && (
                  <Button
                    {...looks}
                    size="small"
                    busy={busy}
                    disabled={kept.length === 0}
                    onClick={() =>
                      ask(
                        () => onApprove(kept),
                        () => setYes(true),
                      )
                    }
                  >
                    {say.approve}
                  </Button>
                )}
              </>
            )}
          </>
        )
      }
    >
      {parts?.head?.(kept)}
      {done ? (
        <ol ref={onScreen} className="kazi-list m-0 list-none border-t border-(--btn-line) p-0">
          {kept.map((step, index) => (
            <li key={step.id} className="flex gap-3 px-(--in) py-2 not-first:border-t not-first:border-(--btn-line)">
              <span aria-hidden className={cn("mt-1 w-[2ch] shrink-0 text-end text-(--btn-muted)", fact)}>
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">{body(step)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <SortBase
            {...looks}
            label="Steps"
            numbered
            className="border-t border-(--btn-line)"
            value={kept.map(({ id: own, text }) => ({
              id: own,
              label: text,
              end: (
                <Button
                  {...looks}
                  size="small"
                  variant="quiet"
                  icon={<TrashIcon className="text-(--btn-muted)" />}
                  aria-label={`Remove ${text}`}
                  onClick={() => {
                    setKept(kept.filter((step) => step.id !== own));
                    setSaid(`${text} removed`);
                    focus("new");
                  }}
                />
              ),
            }))}
            onValueChange={(next) => setKept(next.map((item) => kept.find((step) => step.id === item.id)!))}
            parts={{ bare: true, empty: say.empty, body: (item) => body(kept.find((step) => step.id === item.id)!) }}
          />
          <form
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
            className={cn(settingRow, "flex items-center gap-2.5 py-2!")}
          >
            <PlusIcon aria-hidden className="size-4 shrink-0 text-(--btn-muted)" />
            <input
              {...autofill()}
              id={`${id}-new`}
              aria-label={say.add}
              placeholder={say.add}
              value={fresh}
              onChange={(event) => setFresh(event.target.value)}
              className={cn(typed, "h-8 flex-1")}
            />
            <Button {...looks} type="submit" size="small" variant="soft" disabled={!fresh.trim()}>
              Add
            </Button>
          </form>
        </>
      )}
    </SettingCard>
  );
}
