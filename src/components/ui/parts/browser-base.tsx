"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { GlobeIcon, LockIcon, PauseIcon, PlayIcon } from "./signs";
import { StateMark, type RunState } from "./state-mark";

export type BrowserStep = {
  id: string;
  /** What it did, such as `Pressed Search`. */
  label: string;
  /** When, as people read it. */
  time?: string;
  /** Left out, the last one is under way while it runs, and the others are done. */
  state?: RunState;
  /** The page after this step, as a picture. */
  picture?: string;
  /** What it pressed or read, in percent of the picture. */
  target?: { x: number; y: number; width: number; height: number };
};
export type BrowserStatus = "running" | "paused" | "yours" | "done" | "failed";
export type BrowserBaseProps<Step extends BrowserStep = BrowserStep> = Omit<
  ComponentProps<"section">,
  "children" | "onPause"
> &
  Look & {
    /** The address it is at. */
    url?: string;
    /** How the run stands. `yours` is while a person has the page. */
    status?: BrowserStatus;
    /** What it did so far, from the first to the last. */
    steps?: readonly Step[];
    /** The page: a live view of your own. Left out, it is the picture of the last step. */
    children?: ReactNode;
    /** The shape of the page, such as `16 / 10`. */
    ratio?: string;
    /** Runs when someone holds it. Without it, there is no button for that. */
    onPause?: () => void;
    /** Runs when someone lets it go on. */
    onResume?: () => void;
    /** Runs when someone wants to do the next part themselves. */
    onTakeControl?: () => void;
    /** Runs when they give the page back. */
    onHandBack?: () => void;
    /** Leaves out the list of what it did. */
    hideLog?: boolean;
    /** What it is, for screen readers. */
    label?: string;
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  running: "At work",
  paused: "Paused",
  yours: "You have the page",
  done: "Done",
  failed: "Stopped by a problem",
  pause: "Pause",
  resume: "Go on",
  take: "Take control",
  back: "Hand back",
  empty: "No page yet",
  log: "What it did",
};
const marks: Record<BrowserStatus, RunState> = {
  running: "current",
  paused: "waiting",
  yours: "waiting",
  done: "done",
  failed: "failed",
};

export type BrowserParts<Step> = {
  /** The step that shows in place of the last one. */
  step?: Step;
  /** Over the picture. */
  over?: (step: Step) => ReactNode;
  /** Under the page. */
  under?: ReactNode;
  /** Makes the rows of the list go to their step. */
  onPick?: (step: Step) => void;
};

export function BrowserBase<Step extends BrowserStep>({
  url = "",
  status = "running",
  steps = [],
  children,
  ratio = "16 / 10",
  onPause,
  onResume,
  onTakeControl,
  onHandBack,
  hideLog = false,
  label = "Browser of the agent",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: BrowserBaseProps<Step> & { parts?: BrowserParts<Step> }) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const log = useRef<HTMLOListElement>(null);
  // The newest one stays in view, unless someone reads further up.
  const count = steps.length;
  useEffect(() => {
    const list = log.current;
    if (list && list.scrollHeight - list.scrollTop - list.clientHeight < 96) list.scrollTop = list.scrollHeight;
  }, [count]);
  const last = steps.at(-1);
  const seen = parts?.step ?? [...steps].reverse().find((step) => step.picture) ?? last;
  const [, scheme = "", rest = url] = /^(https?:\/\/)?(.*)$/.exec(url) ?? [];
  const [host, ...path] = rest.split(/(?=[/?#])/);
  const old = parts?.step !== undefined && parts.step !== last;
  return (
    <section
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <div className="flex items-center gap-2 border-b border-(--btn-line) p-2">
        <p className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] bg-(--btn-soft) px-2.5 text-[0.8125rem]">
          <span aria-hidden className="flex text-(--btn-muted) [&_svg]:size-3.5">
            {scheme === "https://" ? <LockIcon /> : <GlobeIcon />}
          </span>
          <span className="sr-only">Address: </span>
          <span className="truncate" title={url}>
            {host}
            <span className="text-(--btn-muted)">{path.join("")}</span>
          </span>
        </p>
      </div>
      <div className={cn(!hideLog && count > 0 && "@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_15rem]")}>
        <div className="min-w-0">
          <div className="relative w-full overflow-clip bg-(--btn-soft)" style={{ aspectRatio: ratio }}>
            {(!old && children) ||
              (seen?.picture ? (
                <img
                  src={seen.picture}
                  alt={`The page after: ${seen.label}`}
                  className="absolute inset-0 size-full object-cover object-top"
                />
              ) : (
                <p className="grid h-full place-items-center text-(--btn-muted)">{say.empty}</p>
              ))}
            {seen && parts?.over?.(seen)}
          </div>
          {parts?.under}
        </div>
        {!hideLog && count > 0 && (
          <ol
            ref={log}
            aria-label={say.log}
            tabIndex={parts?.onPick ? undefined : 0}
            className={cn(
              "m-0 max-h-40 list-none overflow-y-auto overscroll-contain border-t border-(--btn-line) p-1.5 [scrollbar-width:thin] @2xl:max-h-none @2xl:border-s @2xl:border-t-0 @2xl:[contain:size]",
              lineInside,
            )}
          >
            {steps.map((step) => {
              const state = step.state ?? (step === last && status === "running" ? "current" : "done");
              const row = (
                <>
                  <StateMark state={state} className="mt-0.5" />
                  <span
                    className={cn(
                      "min-w-0 flex-1 leading-snug text-pretty",
                      state === "failed" ? "text-(--btn-red)" : state !== "current" && "text-(--btn-muted)",
                    )}
                  >
                    {step.label}
                  </span>
                  {step.time && (
                    <span className={cn("mt-0.5 shrink-0 text-[0.75rem] text-(--btn-muted)", fact, "text-[0.75rem]")}>
                      {step.time}
                    </span>
                  )}
                </>
              );
              const shape =
                "flex w-full items-start gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1.5 text-start text-[0.8125rem]";
              return (
                <li key={step.id}>
                  {parts?.onPick ? (
                    <button
                      type="button"
                      aria-current={step === seen ? "step" : undefined}
                      onClick={() => parts.onPick!(step)}
                      className={cn(
                        shape,
                        "cursor-pointer transition-colors duration-150 hover:bg-(--btn-soft) aria-[current]:bg-(--btn-soft)",
                        lineInside,
                      )}
                    >
                      {row}
                    </button>
                  ) : (
                    <span className={shape}>{row}</span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <footer className="flex min-h-12 flex-wrap items-center gap-2 border-t border-(--btn-line) py-2 ps-3.5 pe-2">
        <span className="flex min-w-0 flex-1 basis-40 items-center gap-2">
          <span aria-hidden className="flex">
            <StateMark state={marks[status]} />
          </span>
          <span role="status" className={cn("shrink-0 font-medium", status === "failed" && "text-(--btn-red)")}>
            {say[status]}
          </span>
          {status === "running" && last && (
            <span className="truncate text-[0.8125rem] text-(--btn-muted)">{last.label}</span>
          )}
        </span>
        <span className="flex gap-1.5">
          {status === "running" && onPause && (
            <Button {...looks} size="small" variant="soft" icon={<PauseIcon />} onClick={onPause}>
              {say.pause}
            </Button>
          )}
          {status === "paused" && onResume && (
            <Button {...looks} size="small" variant="soft" icon={<PlayIcon />} onClick={onResume}>
              {say.resume}
            </Button>
          )}
          {(status === "running" || status === "paused") && onTakeControl && (
            <Button {...looks} size="small" variant="outline" onClick={onTakeControl}>
              {say.take}
            </Button>
          )}
          {status === "yours" && onHandBack && (
            <Button {...looks} size="small" onClick={onHandBack}>
              {say.back}
            </Button>
          )}
        </span>
      </footer>
    </section>
  );
}
