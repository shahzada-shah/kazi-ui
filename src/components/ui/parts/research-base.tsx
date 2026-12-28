"use client";

import { onScreen } from "@/lib/on-screen";
import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, line, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { Reveal } from "./reveal";
import { ChevronDownIcon, ExternalLinkIcon } from "./signs";
import { StateMark } from "./state-mark";

export type ResearchSource = {
  title: string;
  href?: string;
  /** Where it is from, such as `harbor.example`. */
  detail?: string;
};
export type ResearchStep = {
  text: string;
  /** How far it is. Left out, it is done. */ state?: "waiting" | "current" | "done" | "failed";
};
export type ResearchBaseProps<Source extends ResearchSource = ResearchSource> = Omit<
  ComponentProps<"article">,
  "title" | "children"
> &
  Look & {
    /** What was asked. */
    title?: ReactNode;
    /** A line under it, such as when it was made. */
    description?: ReactNode;
    /** What was done for it, step by step. */
    plan?: readonly ResearchStep[];
    /** What was read, in the order of its numbers. */
    sources?: readonly Source[];
    /** The report. Write `[1]` where the first source belongs, and `[1, 3]` for two of them. */
    children?: ReactNode;
    /** It is still being written. */
    busy?: boolean;
    /** The plan and the sources are open at the start. */
    defaultOpen?: boolean;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  plan: "Plan",
  sources: "Sources",
  report: "Report",
  source: "Source",
  busy: "Still being written",
  empty: "The report comes here",
};
const NONE: readonly never[] = [];

function Fold({
  id,
  title,
  count,
  start,
  open,
  onOpen,
  still,
  children,
}: {
  id: string;
  title: string;
  count: number;
  start?: ReactNode;
  open: boolean;
  onOpen: (open: boolean) => void;
  still: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className="border-t border-(--btn-line)">
      <h4>
        <button
          type="button"
          id={`${id}-title`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => onOpen(!open)}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2 px-5 py-3 text-start font-medium transition-colors duration-150 hover:bg-(--btn-soft)",
            line,
            "outline-offset-[-2px]",
          )}
        >
          {start}
          {title}
          <span className={cn("text-[0.75rem] font-normal text-(--btn-muted)", fact)}>{count}</span>
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "ms-auto size-4 text-(--btn-muted)",
              !still && "transition-[rotate] duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </h4>
      <Reveal id={id} open={open} still={still}>
        <div className="px-5 pt-1 pb-4">{children}</div>
      </Reveal>
    </section>
  );
}

export function ResearchBase<Source extends ResearchSource>({
  title = "Report",
  description,
  plan = NONE,
  sources = NONE,
  children,
  busy = false,
  defaultOpen = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  onCite,
  beside,
  ...props
}: ResearchBaseProps<Source> & {
  /** At the end of the title. */
  tools?: ReactNode;
  /** Runs with the number of a source. It says yes when it shows it in its own way. */
  onCite?: (number: number) => boolean;
  /** Beside the report. */
  beside?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const id = useId();
  const still = useStill(motion);
  const [opened, setOpened] = useState({ plan: defaultOpen, sources: defaultOpen });
  const cite = (number: number) => {
    if (onCite?.(number)) return;
    setOpened((now) => ({ ...now, sources: true }));
    // It has to be open before anything in it can take the focus.
    requestAnimationFrame(() => {
      const row = document.getElementById(`${id}-${number}`);
      row?.focus({ preventScroll: true });
      row?.scrollIntoView?.({ block: "nearest", behavior: still ? "auto" : "smooth" });
    });
  };
  const mark = (text: string) =>
    text.split(/(\s*\[\d+(?:\s*,\s*\d+)*\])/).map((part, index) => {
      if (index % 2 === 0) return part;
      return [...new Set(part.match(/\d+/g)!.map(Number))]
        .filter((number) => sources[number - 1])
        .map((number) => (
          <button
            key={`${index}-${number}`}
            type="button"
            aria-label={`${say.source} ${number}: ${sources[number - 1].title}`}
            title={sources[number - 1].title}
            onClick={() => cite(number)}
            className={cn(
              "mx-0.5 inline-grid h-4 min-w-4 cursor-pointer place-items-center rounded-[min(0.25rem,var(--btn-corner))] bg-(--btn-soft) px-1 align-[0.15em] font-mono text-[0.6875rem] leading-none text-(--btn-muted) tabular-nums transition-colors duration-150 hover:bg-(--btn-soft-hover) hover:text-(--btn-text)",
              line,
            )}
          >
            {number}
          </button>
        ));
    });
  // The words inside of headings, lists and paragraphs count too.
  const walk = (node: ReactNode): ReactNode =>
    Children.map(node, (each) => {
      if (typeof each === "string") return mark(each);
      if (!isValidElement(each)) return each;
      const { children: inner } = (each as ReactElement<{ children?: ReactNode }>).props;
      return inner === undefined || typeof inner === "function" ? each : cloneElement(each, undefined, walk(inner));
    });
  const states = plan.map(({ state = "done" }) => state);
  const all = states.includes("failed") ? "failed" : states.every((state) => state === "done") ? "done" : "current";
  return (
    <article
      aria-labelledby={`${id}-name`}
      aria-busy={busy || undefined}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "@container w-full min-w-0 overflow-clip text-start text-sm",
      )}
    >
      <header className="flex items-start gap-4 px-5 py-4">
        <div className="grid min-w-0 flex-1 gap-1">
          <h3 id={`${id}-name`} className="text-base font-semibold tracking-[-0.01em] text-pretty">
            {title}
          </h3>
          {description && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{description}</p>}
        </div>
        {tools && <div className="-my-1 -me-2 flex shrink-0 items-center gap-1">{tools}</div>}
      </header>
      {plan.length > 0 && (
        <Fold
          id={`${id}-plan`}
          title={say.plan}
          count={plan.length}
          start={<StateMark state={all} />}
          open={opened.plan}
          onOpen={(open) => setOpened({ ...opened, plan: open })}
          still={still}
        >
          <ol ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-2 p-0">
            {plan.map(({ text, state = "done" }, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <StateMark state={state} className="mt-0.5" />
                <span className={cn("min-w-0 text-pretty", state === "waiting" && "text-(--btn-muted)")}>{text}</span>
              </li>
            ))}
          </ol>
        </Fold>
      )}
      <div
        className={cn(
          "grid border-t border-(--btn-line)",
          Boolean(beside) && "@2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
        )}
      >
        <section
          aria-label={say.report}
          data-report=""
          className="grid min-w-0 content-start gap-4 px-5 py-5 text-[0.9375rem] leading-relaxed text-pretty"
        >
          {Children.count(children) > 0
            ? walk(children)
            : !busy && <p className="py-8 text-center text-sm text-(--btn-muted)">{say.empty}</p>}
          {busy && (
            <p role="status" className="flex items-center gap-2 text-sm text-(--btn-muted)">
              <StateMark state="current" />
              {say.busy}
            </p>
          )}
        </section>
        {beside}
      </div>
      {sources.length > 0 && (
        <Fold
          id={`${id}-sources`}
          title={say.sources}
          count={sources.length}
          open={opened.sources}
          onOpen={(open) => setOpened({ ...opened, sources: open })}
          still={still}
        >
          <ol ref={onScreen} role="list" className="kazi-list m-0 -mx-2 list-none p-0">
            {sources.map(({ title: name, href, detail }, index) => (
              <li
                key={index}
                id={`${id}-${index + 1}`}
                tabIndex={-1}
                className="flex min-w-0 items-baseline gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1.5 outline-none focus:bg-(--btn-soft)"
              >
                <span className={cn("w-[2ch] shrink-0 text-end text-[0.75rem] text-(--btn-muted)", fact)}>
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 text-pretty">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        "text-inherit underline decoration-(--btn-faint) underline-offset-3 hover:decoration-current",
                        line,
                      )}
                    >
                      {name}
                      <ExternalLinkIcon size={12} className="ms-1 inline align-[-0.1em] text-(--btn-muted)" />
                      <span className="sr-only"> (opens a new tab)</span>
                    </a>
                  ) : (
                    name
                  )}
                  {detail && <span className="ms-2 text-(--btn-muted)">{detail}</span>}
                </span>
              </li>
            ))}
          </ol>
        </Fold>
      )}
    </article>
  );
}
