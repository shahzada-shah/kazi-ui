"use client";

import { useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { useStill } from "./button-parts";
import { SettingCard, type SettingCardProps } from "./setting-parts";
import { CheckIcon } from "./signs";

export type ComparedAnswer = {
  id: string;
  /** What it says. */
  text: ReactNode;
  /** Who wrote it. People see it once they have voted. */
  from?: string;
};
export type VersusBaseProps = Omit<SettingCardProps, "title"> & {
  /** What was asked. */
  question?: ReactNode;
  /** The two answers. */
  answers?: readonly ComparedAnswer[];
  /** The id of the better one, or `"same"`, when you keep it yourself. */
  vote?: string | null;
  /** The id of the better one at the start. */
  defaultVote?: string | null;
  /** Runs when someone votes. */
  onVoteChange?: (vote: string | null) => void;
  /** Lets people see who wrote them before they vote. */
  open?: boolean;
  /** Leaves out the button for when both are as good. */
  hideSame?: boolean;
};

const NOTHING: readonly never[] = [];
const letter = (index: number) => String.fromCharCode(65 + index);

export function VersusBase({
  question,
  answers = NOTHING,
  vote,
  defaultVote = null,
  onVoteChange,
  open = false,
  hideSame = false,
  most = 2,
  ...props
}: VersusBaseProps & { /** How many are shown. */ most?: number }) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [picked, setPicked] = useKept<string | null>(vote, defaultVote, onVoteChange);
  const [peek, setPeek] = useState(false);
  const shown = answers.slice(0, most);
  const known = open || peek || picked !== null;
  const named = shown.some(({ from }) => from);
  return (
    <SettingCard
      {...props}
      title={question}
      name="Which answer is better?"
      said={
        picked === null
          ? ""
          : picked === "same"
            ? "Both are as good"
            : `Answer ${letter(shown.findIndex(({ id }) => id === picked))} is better`
      }
      className={cn("@container", props.className)}
    >
      <div
        className={cn(
          "grid overflow-clip border-t border-(--btn-line)",
          shown.length === 2 ? "@lg:grid-cols-2" : "@lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]",
        )}
      >
        {shown.map((answer, index) => {
          const best = picked === answer.id;
          return (
            <article
              key={answer.id}
              aria-label={`Answer ${letter(index)}`}
              className={cn(
                "-ms-px -mt-px flex min-w-0 flex-col gap-3 border-s border-t border-(--btn-line) px-5 py-4 transition-colors duration-200",
                best && "bg-(--btn-soft)",
              )}
            >
              <p className="flex min-h-5 items-baseline gap-2 text-[0.8125rem]">
                <span className="font-medium">Answer {letter(index)}</span>
                {known && answer.from && (
                  <span
                    className={cn(
                      "truncate text-(--btn-muted)",
                      !still && "transition-opacity duration-300 starting:opacity-0",
                    )}
                  >
                    {answer.from}
                  </span>
                )}
              </p>
              <div className="flex-1 leading-relaxed text-pretty break-words">{answer.text}</div>
              <Button
                {...looks}
                size="small"
                variant={best ? "solid" : "soft"}
                className="self-start"
                aria-pressed={best}
                aria-label={`Answer ${letter(index)} is better`}
                icon={best ? <CheckIcon /> : undefined}
                onClick={() => setPicked(best ? null : answer.id)}
              >
                {best ? "This one" : "Better"}
              </Button>
            </article>
          );
        })}
      </div>
      {(!hideSame || (named && !open)) && (
        <div className="flex flex-wrap items-center gap-2 border-t border-(--btn-line) px-(--in) py-3">
          {!hideSame && (
            <Button
              {...looks}
              size="small"
              variant="quiet"
              className="-ms-3"
              aria-pressed={picked === "same"}
              icon={picked === "same" ? <CheckIcon /> : undefined}
              onClick={() => setPicked(picked === "same" ? null : "same")}
            >
              {shown.length > 2 ? "All are as good" : "Both are as good"}
            </Button>
          )}
          {named && !open && picked === null && (
            <Button
              {...looks}
              size="small"
              variant="quiet"
              className="@max-lg:-ms-3 @lg:-me-3 @lg:ms-auto"
              aria-pressed={peek}
              onClick={() => setPeek(!peek)}
            >
              {peek ? "Hide who wrote them" : "Show who wrote them"}
            </Button>
          )}
        </div>
      )}
    </SettingCard>
  );
}
