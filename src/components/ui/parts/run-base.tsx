"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { fact, Spinner, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { writeSeconds } from "./media-parts";
import { shortCount } from "./short-count";
import { CheckIcon, ClockIcon, PauseIcon, PlayIcon, StopIcon, WarningIcon } from "./signs";

export type RunStatus = "running" | "paused" | "waiting" | "completed" | "failed" | "canceled";
export type RunBaseProps = Omit<ComponentProps<"div">, "children" | "onPause"> &
  Look & {
    /** How it stands. */
    status?: RunStatus;
    /** What it does now, or why it stopped. */
    detail?: ReactNode;
    /** Seconds it ran so far. It counts on by itself while it runs. */
    seconds?: number;
    /** The step it is at. */
    step?: number;
    /** How many steps there are, when that is known. */
    steps?: number;
    /** How many tokens it used. */
    tokens?: number;
    /** Runs when someone holds it. Without it, there is no button for that. */
    onPause?: () => void;
    /** Runs when someone lets it go on. */
    onResume?: () => void;
    /** Runs when someone stops it for good, after they said so twice. */
    onCancel?: () => void | Promise<unknown>;
    /** What runs, for screen readers. */
    label?: string;
    /** A panel with a line around it, or only the row. */
    variant?: "card" | "plain";
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  running: "Running",
  paused: "Paused",
  waiting: "Waiting for you",
  completed: "Done",
  failed: "Failed",
  canceled: "Stopped",
  pause: "Pause",
  resume: "Go on",
  cancel: "Stop",
  question: "Stop this run?",
  questionDetail: "What it did so far stays. It cannot go on from here.",
};

export function RunBase({
  status = "running",
  detail,
  seconds = 0,
  step,
  steps,
  tokens,
  onPause,
  onResume,
  onCancel,
  label = "Run",
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  under,
  ...props
}: RunBaseProps & {
  /** Stands before the buttons. */
  tools?: ReactNode;
  /** Stands under the row. */
  under?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const time = useCount(seconds, status === "running");
  const going = status === "running" || status === "paused" || status === "waiting";
  const signs: Record<RunStatus, ReactNode> = {
    running: <Spinner />,
    paused: <PauseIcon />,
    waiting: <ClockIcon />,
    completed: <CheckIcon />,
    failed: <WarningIcon />,
    canceled: <StopIcon />,
  };
  const facts = [
    step !== undefined && {
      short: steps === undefined ? `step ${step}` : `${step}/${steps}`,
      long: steps === undefined ? `Step ${step}` : `Step ${step} of ${steps}`,
    },
    tokens !== undefined && { short: `${shortCount(tokens)} tokens`, long: `${tokens.toLocaleString("en-US")} tokens` },
  ].filter((each) => each !== false);
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && panel,
        "w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-3", variant === "card" && "p-3 ps-4")}>
        <div className="flex min-w-40 flex-1 items-start gap-2.5">
          <span
            aria-hidden
            className={cn(
              "mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4",
              status === "failed" ? "text-(--btn-red)" : "text-(--btn-muted)",
            )}
          >
            {signs[status]}
          </span>
          <span className="grid min-w-0 gap-0.5">
            <span className="flex flex-wrap items-baseline gap-x-2.5">
              <span role="status" className={cn("font-medium", status === "failed" && "text-(--btn-red)")}>
                {say[status]}
              </span>
              <span className={cn("text-[0.75rem] text-(--btn-muted)", fact)}>
                <span aria-label={`${Math.floor(time)} seconds`} role="timer" aria-live="off">
                  {writeSeconds(time)}
                </span>
                {facts.map(({ short, long }) => (
                  <span key={long}>
                    <span aria-hidden> · {short}</span>
                    <span className="sr-only">, {long}</span>
                  </span>
                ))}
              </span>
            </span>
            {detail && <span className="truncate text-[0.8125rem] text-(--btn-muted)">{detail}</span>}
          </span>
        </div>
        <div className="flex items-center gap-1.5 empty:hidden">
          {tools}
          {onPause && status === "running" && (
            <Button {...looks} size="small" variant="soft" icon={<PauseIcon />} onClick={onPause}>
              {say.pause}
            </Button>
          )}
          {onResume && status === "paused" && (
            <Button {...looks} size="small" icon={<PlayIcon />} onClick={onResume}>
              {say.resume}
            </Button>
          )}
          {onCancel && going && (
            <ConfirmPopover
              {...looks}
              align="end"
              danger
              title={say.question}
              description={say.questionDetail}
              confirmLabel={say.cancel}
              onConfirm={onCancel}
            >
              <Button {...looks} size="small" variant="quiet" icon={<StopIcon />}>
                {say.cancel}
              </Button>
            </ConfirmPopover>
          )}
        </div>
      </div>
      {under}
      {step !== undefined && steps !== undefined && steps > 0 && (
        <span aria-hidden className="block h-0.5 bg-(--btn-on-soft)">
          <span
            className={cn(
              "block h-full origin-left rtl:origin-right",
              status === "failed" ? "bg-(--btn-red)" : "bg-(--btn-live)",
              !still && "transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{ transform: `scaleX(${Math.min(1, step / steps)})` }}
          />
        </span>
      )}
    </div>
  );
}

/** Counts on from what the app said last, for as long as it runs. */
function useCount(seconds: number, runs: boolean) {
  const [extra, setExtra] = useState({ from: seconds, by: 0 });
  const kept = useRef(0);
  useEffect(() => {
    kept.current = 0;
  }, [seconds]);
  useEffect(() => {
    if (!runs) return;
    const start = performance.now() - kept.current * 1000;
    const timer = setInterval(() => {
      kept.current = (performance.now() - start) / 1000;
      setExtra({ from: seconds, by: kept.current });
    }, 250);
    return () => clearInterval(timer);
  }, [seconds, runs]);
  return seconds + (extra.from === seconds ? extra.by : 0);
}
