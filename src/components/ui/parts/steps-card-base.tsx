"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, line, lineInside, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { Reveal } from "./reveal";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon } from "./signs";

export type OnboardingStep = {
  id: string;
  label: string;
  /** A quieter line under it. */
  hint?: ReactNode;
  /** Where to do it. */
  href?: string;
  /** It cannot be done yet, and the reason why. */
  locked?: string;
};

export type StepsCardProps<Step extends OnboardingStep = OnboardingStep> = Omit<
  ComponentProps<"section">,
  "children" | "title"
> &
  Look & {
    /** What there is to do. */
    steps?: readonly Step[];
    /** The ones that are done, by id, when you keep them yourself. */
    done?: readonly string[];
    /** The ones that are done at the start. */
    defaultDone?: readonly string[];
    /** Runs when someone checks one off, or takes that back. */
    onDoneChange?: (done: readonly string[]) => void;
    /** Runs when someone presses the name of a step. */
    onStep?: (id: string) => void;
    title?: ReactNode;
    /** Whether the steps show at the start. */
    defaultOpen?: boolean;
    /** Runs when someone puts it away for good. It adds a button for that. */
    onDismiss?: () => void;
    /** People cannot check steps off. Your app knows what is done. */
    readOnly?: boolean;
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  left: (left: number) => (left === 0 ? "All done" : `${left} left`),
  done: "Done",
  dismiss: "Put away",
  show: "Show the steps",
  hide: "Hide the steps",
};
const NONE: readonly string[] = [];

export function StepsCardBase<Step extends OnboardingStep>({
  steps = [],
  done,
  defaultDone = NONE,
  onDoneChange,
  onStep,
  title = "Get started",
  defaultOpen = true,
  onDismiss,
  readOnly = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  inside,
  finished,
  ...props
}: StepsCardProps<Step> & {
  /** What a step opens to show. */
  inside?: (step: Step, tools: { done: boolean; finish: () => void }) => ReactNode;
  /** Shown in place of the steps once all are done. */
  finished?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const base = useId();
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [checked, setChecked] = useKept(done, defaultDone, onDoneChange);
  const [open, setOpen] = useState(defaultOpen);
  const next = steps.find(({ id, locked }) => !checked.includes(id) && !locked)?.id;
  // The next step is open, until someone opens another.
  const [chosen, setChosen] = useState<string | null>();
  const opened = chosen === undefined ? next : chosen;
  const count = steps.filter(({ id }) => checked.includes(id)).length;
  const all = steps.length > 0 && count === steps.length;
  const mark = (id: string, on: boolean) => {
    setChecked(on ? [...checked, id] : checked.filter((each) => each !== id));
    if (on) setChosen(undefined);
  };
  return (
    <section
      aria-labelledby={`${base}-title`}
      {...props}
      {...dress({ ...looks, className, style }, panel, "grid w-full min-w-0 text-start")}
    >
      <header className="flex items-center gap-2 p-5 pe-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 id={`${base}-title`} className="truncate text-base font-semibold tracking-[-0.01em]">
            {title}
          </h3>
          <p role="status" className="text-[0.8125rem] text-(--btn-muted)">
            <span className={fact}>{count}</span> of <span className={fact}>{steps.length}</span> done,{" "}
            {say.left(steps.length - count).toLowerCase()}
          </p>
        </div>
        <Button
          {...looks}
          size="small"
          variant="quiet"
          aria-label={open ? say.hide : say.show}
          aria-expanded={open}
          aria-controls={`${base}-steps`}
          icon={<ChevronDownIcon className={cn(!still && "transition-[rotate] duration-200", open && "rotate-180")} />}
          onClick={() => setOpen(!open)}
        />
        {onDismiss && (
          <Button
            {...looks}
            size="small"
            variant="quiet"
            aria-label={say.dismiss}
            icon={<CloseIcon />}
            onClick={onDismiss}
          />
        )}
      </header>
      <div
        role="progressbar"
        aria-label="Steps done"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={count}
        className="mx-5 h-1 overflow-hidden rounded-full bg-(--btn-on-soft)"
      >
        <span
          className={cn(
            "block h-full rounded-full bg-(--btn-live)",
            !still && "transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ width: `${steps.length ? (count / steps.length) * 100 : 0}%` }}
        />
      </div>
      <Reveal id={`${base}-steps`} open={open} still={still}>
        <div className="p-2 pt-3">
          {all && finished ? (
            finished
          ) : (
            <ol ref={onScreen} className="kazi-list m-0 grid list-none p-0">
              {steps.map((step) => {
                const { id, label, hint, href, locked } = step;
                const on = checked.includes(id);
                const more = inside?.(step, { done: on, finish: () => mark(id, true) });
                const words = (
                  <>
                    <span
                      className={cn(
                        "transition-colors duration-150",
                        on ? "text-(--btn-muted) line-through decoration-(--btn-faint)" : "font-medium",
                      )}
                    >
                      {label}
                    </span>
                    {(locked ?? hint) && (
                      <span className="mt-0.5 block text-[0.8125rem] font-normal text-pretty text-(--btn-muted)">
                        {locked ?? hint}
                      </span>
                    )}
                  </>
                );
                const shape = cn(
                  "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[min(0.375rem,var(--btn-corner))] py-2.5 text-start text-inherit no-underline",
                  line,
                );
                return (
                  <li
                    key={id}
                    className="rounded-[min(0.625rem,var(--btn-corner))] transition-colors duration-150 has-[a:hover,button:hover]:bg-(--btn-soft)"
                  >
                    <div className={cn("flex items-start gap-3 px-3 text-sm", locked && "opacity-60")}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        aria-label={label}
                        disabled={readOnly || Boolean(locked)}
                        onClick={() => mark(id, !on)}
                        className={cn(
                          "relative mt-3 grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors duration-150 before:absolute before:-inset-2.5 disabled:cursor-default",
                          on
                            ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                            : "border-(--btn-faint)",
                          line,
                        )}
                      >
                        {on && <CheckIcon size="0.75rem" weight="bold" />}
                      </button>
                      {more && !locked ? (
                        <button
                          type="button"
                          aria-expanded={opened === id}
                          onClick={() => setChosen(opened === id ? null : id)}
                          className={shape}
                        >
                          <span className="min-w-0 flex-1">{words}</span>
                          <ChevronDownIcon
                            size="1rem"
                            className={cn(
                              "text-(--btn-muted)",
                              !still && "transition-[rotate] duration-200",
                              opened === id && "rotate-180",
                            )}
                          />
                        </button>
                      ) : href && !locked ? (
                        <a href={href} onClick={() => onStep?.(id)} className={shape}>
                          <span className="min-w-0 flex-1">{words}</span>
                          <ChevronRightIcon size="1rem" className="text-(--btn-muted) rtl:-scale-x-100" />
                        </a>
                      ) : onStep && !locked ? (
                        <button type="button" onClick={() => onStep(id)} className={cn(shape, lineInside)}>
                          <span className="min-w-0 flex-1">{words}</span>
                          <ChevronRightIcon size="1rem" className="text-(--btn-muted) rtl:-scale-x-100" />
                        </button>
                      ) : (
                        <span className="min-w-0 flex-1 py-2.5">{words}</span>
                      )}
                    </div>
                    {more && !locked && (
                      <Reveal open={opened === id} still={still}>
                        <div className="ps-[2.625rem] pe-3 pb-3.5 text-sm">{more}</div>
                      </Reveal>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </Reveal>
    </section>
  );
}
