"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { CheckboxGroup } from "../checkbox-group";
import { Progress } from "../progress";
import { RadioGroup } from "../radio-group";
import { Textarea } from "../textarea";
import { fact, line, SOFT, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { PickBase } from "./pick-base";
import { CircleCheckIcon } from "./signs";
import { Smooth } from "./smooth";

export type SurveyAnswer = string | readonly string[] | number;
export type SurveyAnswers = Readonly<Record<string, SurveyAnswer>>;
export type SurveyQuestion = {
  id: string;
  /** What it asks. */
  title: string;
  /** A line under it that helps. */
  hint?: ReactNode;
  /** One of a few, any of a few, a number on a scale, or a few words. */
  kind?: "one" | "many" | "scale" | "words";
  /** What can be picked, for `one` and `many`. */
  options?: readonly (string | { label: string; value?: string; hint?: string })[];
  /** The last number of the scale. */
  max?: number;
  /** What the two ends of the scale mean. */
  ends?: readonly [string, string];
  /** Can be left out. */
  optional?: boolean;
};
export type SurveyBaseProps<Question extends SurveyQuestion = SurveyQuestion> = Omit<
  ComponentProps<"section">,
  "children" | "title" | "onSubmit"
> &
  Look & {
    /** What it asks, one question at a time. */
    questions?: readonly Question[];
    /** What it is about. */
    title?: string;
    /** The answers at the start, by the id of the question. */
    defaultAnswers?: SurveyAnswers;
    /** Runs on every change, with all answers so far. */
    onAnswersChange?: (answers: SurveyAnswers) => void;
    /** Runs at the end, with the answers to what was asked. When it gives a promise, the button waits for it. */
    onSubmit?: (answers: SurveyAnswers) => unknown;
    /** Leaves out the page at the end where people look over what they said. */
    noReview?: boolean;
    /** What it says when it is done. */
    thanks?: ReactNode;
    /** The words on the buttons and pages. */
    labels?: Partial<typeof words>;
  };

const words = {
  back: "Back",
  next: "Next",
  skip: "Skip",
  send: "Send",
  review: "Look it over",
  change: "Change",
  none: "No answer",
  missing: "Answer this one first.",
  failed: "It was not sent. Try again.",
  thanks: "Thank you",
};
const NONE: readonly never[] = [];
const has = (answer: SurveyAnswer | undefined) =>
  answer !== undefined && (typeof answer === "number" || answer.length > 0);
const readOption = (option: NonNullable<SurveyQuestion["options"]>[number]) =>
  typeof option === "string"
    ? { label: option, value: option, hint: undefined }
    : { hint: undefined, ...option, value: option.value ?? option.label };

export function SurveyBase<Question extends SurveyQuestion>({
  questions = NONE,
  title = "Survey",
  defaultAnswers = {},
  onAnswersChange,
  onSubmit,
  noReview = false,
  thanks,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  asks,
  hurry,
  ...props
}: SurveyBaseProps<Question> & {
  /** The questions that are asked, given the answers so far. */
  asks?: (questions: readonly Question[], answers: SurveyAnswers) => readonly Question[];
  /** Goes on by itself after one of a few was picked, after so many milliseconds. */
  hurry?: number;
}) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const page = useRef<HTMLDivElement>(null);
  const pointed = useRef(false);
  const [answers, setAnswers] = useState(defaultAnswers);
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState<boolean | null>(null);
  const [state, setState] = useState<"missing" | "busy" | "failed" | "done" | null>(null);
  const asked = asks ? asks(questions, answers) : questions;
  const here = Math.min(at, asked.length);
  const question = asked[here];
  const answer = question && answers[question.id];
  const last = here === asked.length - 1;

  useEffect(() => {
    // The start is for the page to decide. After that the focus goes along.
    if (from === null || !page.current) return;
    page.current.focus({ preventScroll: true });
    if (!still)
      page.current.animate(
        [
          { opacity: 0, translate: `${from ? 16 : -16}px 0` },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 300, easing: SOFT },
      );
  }, [here, state === "done", from, still]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (to: number) => {
    setState(null);
    setFrom(to > here);
    setAt(to);
  };
  const send = async () => {
    setState("busy");
    try {
      await onSubmit?.(
        Object.fromEntries(asked.filter((each) => has(answers[each.id])).map((each) => [each.id, answers[each.id]])),
      );
      setFrom(true);
      setState("done");
    } catch {
      setState("failed");
    }
  };
  const next = () => {
    if (!question) return void send();
    if (!has(answer) && !question.optional) return setState("missing");
    if (last && noReview) return void send();
    go(here + 1);
  };
  const set = (value: SurveyAnswer) => {
    if (!question) return;
    const all = { ...answers, [question.id]: value };
    setAnswers(all);
    onAnswersChange?.(all);
    setState(null);
    // Only after a press. With the arrow keys people are still looking.
    if (
      hurry !== undefined &&
      question.kind !== "many" &&
      question.kind !== "words" &&
      pointed.current &&
      !(last && noReview)
    )
      setTimeout(() => go(here + 1), hurry);
  };
  const told = (each: SurveyQuestion) => {
    const given = answers[each.id];
    if (!has(given)) return <span className="text-(--btn-muted)">{say.none}</span>;
    const name = (value: string) =>
      each.options?.map(readOption).find((option) => option.value === value)?.label ?? value;
    return typeof given === "number"
      ? `${given} of ${each.max ?? 5}`
      : typeof given === "string"
        ? name(given)
        : given!.map(name).join(", ");
  };
  const field = () => {
    if (!question) return null;
    const { kind = "one", options = [], max = 5, ends } = question;
    const shared = {
      ...looks,
      "aria-labelledby": `${id}-title`,
      "aria-describedby": question.hint ? `${id}-hint` : undefined,
      error: state === "missing" ? say.missing : undefined,
    };
    if (kind === "words")
      return (
        <Textarea
          {...shared}
          key={question.id}
          rows={3}
          value={typeof answer === "string" ? answer : ""}
          onValueChange={(value) => set(String(value))}
        />
      );
    if (kind === "many")
      return (
        <CheckboxGroup
          {...shared}
          key={question.id}
          variant="card"
          items={options.map(readOption)}
          value={Array.isArray(answer) ? answer : []}
          onValueChange={set}
        />
      );
    if (kind === "one")
      return (
        <RadioGroup
          {...shared}
          key={question.id}
          variant="card"
          items={options.map(readOption)}
          value={typeof answer === "string" ? answer : null}
          onValueChange={set}
        />
      );
    return (
      <PickBase
        {...shared}
        key={question.id}
        value={typeof answer === "number" ? String(answer) : null}
        onValueChange={(value) => set(Number(value))}
        items={Array.from({ length: max }, (_, index) => ({
          value: String(index + 1),
          name: `${index + 1} of ${max}${index === 0 && ends ? `, ${ends[0]}` : index === max - 1 && ends ? `, ${ends[1]}` : ""}`,
        }))}
        row="flex gap-1.5"
        tile={(_, on) =>
          cn(
            "grid h-11 min-w-0 flex-1 place-items-center rounded-[min(0.625rem,var(--btn-corner))] border transition-colors duration-150",
            on
              ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)"
              : "border-(--btn-line) bg-(--btn-panel) hover:border-(--btn-faint)",
          )
        }
        foot={() =>
          ends && (
            <p aria-hidden className="mt-1.5 flex justify-between gap-4 text-[0.8125rem] text-(--btn-muted)">
              <span>{ends[0]}</span>
              <span className="text-end">{ends[1]}</span>
            </p>
          )
        }
      >
        {(item) => <span className={fact}>{item.value}</span>}
      </PickBase>
    );
  };
  return (
    <section
      aria-label={title}
      {...props}
      onPointerDownCapture={() => (pointed.current = true)}
      onKeyDownCapture={() => (pointed.current = false)}
      {...dress({ ...looks, className, style }, panel, "w-full min-w-0 overflow-clip text-start text-sm")}
    >
      {state === "done" ? (
        <div
          ref={page}
          tabIndex={-1}
          role="status"
          className="grid justify-items-center gap-2 px-5 py-10 text-center outline-none"
        >
          <CircleCheckIcon aria-hidden className="size-6 text-(--btn-green)" />
          {thanks ?? <p className="text-[1rem] font-semibold tracking-[-0.01em]">{say.thanks}</p>}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 px-5 pt-4">
            <Progress
              {...looks}
              aria-label={title}
              size="small"
              shows="none"
              value={here}
              max={Math.max(1, asked.length)}
              className="flex-1"
            />
            <span className={cn("shrink-0 text-(--btn-muted)", fact)}>
              {Math.min(here + 1, asked.length)} / {asked.length}
            </span>
          </div>
          <Smooth on still={still}>
            <div
              ref={page}
              tabIndex={-1}
              role="group"
              aria-labelledby={`${id}-title`}
              className="px-5 pt-5 pb-4 outline-none"
            >
              <h3 id={`${id}-title`} className="text-[1rem] leading-snug font-semibold tracking-[-0.01em] text-pretty">
                {question ? question.title : say.review}
              </h3>
              {question?.hint && (
                <p id={`${id}-hint`} className="mt-1 text-pretty text-(--btn-muted)">
                  {question.hint}
                </p>
              )}
              {question ? (
                <div className="mt-4">{field()}</div>
              ) : (
                <dl className="mt-3 grid">
                  {asked.map((each, index) => (
                    <div key={each.id} className="relative border-(--btn-line) py-2.5 pe-20 not-first:border-t">
                      <dt className="text-[0.8125rem] text-(--btn-muted)">{each.title}</dt>
                      <dd className="mt-0.5 break-words">
                        {told(each)}
                        <button
                          type="button"
                          aria-label={`${say.change}: ${each.title}`}
                          onClick={() => go(index)}
                          className={cn(
                            "absolute end-0 top-2.5 cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] text-[0.8125rem] font-medium text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-tone)",
                            line,
                          )}
                        >
                          {say.change}
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </Smooth>
          <div className="flex items-center gap-2 border-t border-(--btn-line) p-2.5">
            {here > 0 && (
              <Button {...looks} size="small" variant="quiet" disabled={state === "busy"} onClick={() => go(here - 1)}>
                {say.back}
              </Button>
            )}
            {state === "failed" && (
              <p role="alert" className="ps-1 text-(--btn-red)">
                {say.failed}
              </p>
            )}
            <Button {...looks} size="small" busy={state === "busy"} onClick={next} className="ms-auto">
              {!question || (last && noReview) ? say.send : question.optional && !has(answer) ? say.skip : say.next}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
