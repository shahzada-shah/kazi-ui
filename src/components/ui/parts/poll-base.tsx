"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { fact, lineInside, useStill } from "./button-parts";
import { CheckIcon } from "./signs";
import { dress } from "./dress";

export type PollOption = {
  value: string;
  label: string;
  /** How many picked it, without this person. */
  votes?: number;
};

export type PollBaseProps<Option extends PollOption = PollOption> = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> &
  Look & {
    /** What is asked. */
    question?: string;
    /** The choices, with how many picked each. */
    options?: readonly Option[];
    /** What this person picked, when you keep it yourself. */
    value?: string | null;
    /** What they picked at the start. */
    defaultValue?: string | null;
    /** Called with the choice, when someone votes. */
    onVote?: (value: string) => void;
    /** Shows the result without a vote, such as when it is over. */
    closed?: boolean;
    /** Says how many voted. */
    totalLabel?: (votes: number) => string;
    /** What screen readers hear for their own. */
    pickedLabel?: string;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

export function PollBase<Option extends PollOption>({
  question = "Which one?",
  options,
  value,
  defaultValue = null,
  onVote,
  closed = false,
  totalLabel = (votes) => `${votes.toLocaleString("en-US")} ${votes === 1 ? "vote" : "votes"}`,
  pickedLabel = "Your vote",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  again = false,
  under,
  foot,
  ...props
}: PollBaseProps<Option> & {
  /** Another one can still be picked. */
  again?: boolean;
  /** Stands under a choice, once there is a result. */
  under?: (option: Option, votes: number) => ReactNode;
  foot?: (picked: string | null) => ReactNode;
}) {
  const id = useId();
  const still = useStill(motion);
  const [picked, setPicked] = useKept<string | null>(value, defaultValue, (next) => next !== null && onVote?.(next));
  const list = options ?? [];
  const result = closed || picked !== null;
  const count = (option: Option) => (option.votes ?? 0) + Number(option.value === picked);
  const total = list.reduce((sum, option) => sum + count(option), 0);
  return (
    <div
      role="group"
      aria-labelledby={`${id}-name`}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-sm",
        disabled && "opacity-45",
      )}
    >
      <p id={`${id}-name`} className="font-medium text-pretty">
        {question}
      </p>
      <ul ref={onScreen} className="kazi-list mt-3 grid grid-cols-[minmax(0,1fr)] gap-2">
        {list.map((option) => {
          const own = option.value === picked;
          const part = total ? count(option) / total : 0;
          const share = `${Math.round(part * 100)}%`;
          const inside = (
            <>
              {result && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 start-0",
                    own
                      ? "bg-[color-mix(in_oklab,var(--btn-live)_24%,transparent)]"
                      : "bg-[color-mix(in_oklab,var(--btn-live)_10%,transparent)]",
                    !still && "transition-[width] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] starting:w-0!",
                  )}
                  style={{ width: share }}
                />
              )}
              <span className={cn("relative min-w-0 flex-1 truncate", own && "font-medium")}>{option.label}</span>
              {own && (
                <>
                  <CheckIcon size={14} weight="bold" className="relative shrink-0 text-(--btn-tone)" />
                  <span className="sr-only">{pickedLabel}</span>
                </>
              )}
              {result && (
                <span className={cn("relative w-[4ch] shrink-0 text-end", !own && "text-(--btn-muted)", fact)}>
                  {share}
                </span>
              )}
            </>
          );
          const shape = cn(
            "relative flex min-h-10 w-full items-center gap-2 overflow-clip rounded-[min(0.625rem,var(--btn-corner))] border px-3 text-start",
            own ? "border-(--btn-live)" : "border-(--btn-line)",
          );
          return (
            <li key={option.value}>
              {result && !(again && !closed) ? (
                <div className={shape}>{inside}</div>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={again ? own : undefined}
                  onClick={() => !own && setPicked(option.value)}
                  className={cn(
                    shape,
                    "cursor-pointer transition-colors duration-150 hover:border-(--btn-muted) disabled:cursor-not-allowed",
                    lineInside,
                  )}
                >
                  {inside}
                </button>
              )}
              {result && under?.(option, count(option))}
            </li>
          );
        })}
      </ul>
      <div className="mt-2.5 flex min-h-5 items-center gap-3 text-[0.8125rem] text-(--btn-muted)">
        <p role="status" className={fact}>
          {result ? totalLabel(total) : ""}
        </p>
        {foot?.(picked)}
      </div>
    </div>
  );
}
