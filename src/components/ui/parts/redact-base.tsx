"use client";

import { type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact, line } from "./button-parts";
import { dress, panel } from "./dress";
import { EyeIcon, EyeOffIcon } from "./signs";

export type PrivateSpan = {
  id: string;
  /** Where it starts in the text: how many characters stand before it. */
  start: number;
  /** Where it ends. This character is not part of it. */
  end: number;
  /** What it is, such as `Email`. */
  kind: string;
};

export type RedactBaseProps = Omit<ComponentProps<"section">, "children" | "title" | "onChange"> &
  Look & {
    /** What stands over it. */
    title?: ReactNode;
    /** All of the text. */
    text?: string;
    /** What is private in it. Your app finds it. */
    spans?: readonly PrivateSpan[];
    /** The ids of what is hidden, when you keep them yourself. */
    hidden?: readonly string[];
    /** The ids of what is hidden at the start. Left out, it is all of it. */
    defaultHidden?: readonly string[];
    /** Runs with what is hidden, and with the text as it reads then. */
    onHiddenChange?: (ids: readonly string[], text: string) => void;
    /** A panel with a line around it, or without one. */
    variant?: "card" | "plain";
  };

/** The spans in order. One that starts inside of another is left out. */
export function inOrder(spans: readonly PrivateSpan[], text: string) {
  let at = 0;
  return [...spans]
    .sort((one, two) => one.start - two.start || two.end - one.end)
    .filter(({ start, end }) => {
      if (start < at || end <= start || end > text.length) return false;
      at = end;
      return true;
    });
}
/** The text with a word in place of everything that is hidden. */
export function redacted(text: string, spans: readonly PrivateSpan[], hidden: readonly string[]) {
  let at = 0;
  let out = "";
  for (const { id, start, end, kind } of inOrder(spans, text)) {
    out += text.slice(at, start) + (hidden.includes(id) ? `[${kind}]` : text.slice(start, end));
    at = end;
  }
  return out + text.slice(at);
}

export function RedactBase({
  title = "What is private",
  text = "",
  spans = [],
  hidden,
  defaultHidden,
  onHiddenChange,
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  head,
  ...props
}: RedactBaseProps & {
  /** Stands beside the button that hides all. */
  tools?: (hidden: readonly string[]) => ReactNode;
  /** Stands over the text. */
  head?: (hidden: readonly string[], change: (ids: readonly string[]) => void) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const marked = inOrder(spans, text);
  const [gone, setGone] = useKept<readonly string[]>(hidden, defaultHidden ?? marked.map(({ id }) => id), (ids) =>
    onHiddenChange?.(ids, redacted(text, spans, ids)),
  );
  const count = marked.filter(({ id }) => gone.includes(id)).length;
  const all = count === marked.length;
  return (
    <section
      aria-label={typeof title === "string" ? title : "What is private"}
      {...props}
      {...dress({ ...looks, className, style }, variant === "card" && panel, "w-full min-w-0 text-start text-sm")}
    >
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-(--btn-line) pb-2",
          variant === "card" && "p-2 ps-4",
        )}
      >
        <div className="flex min-w-40 flex-1 flex-wrap items-baseline gap-x-2.5">
          <h3 className="font-medium">{title}</h3>
          <p role="status" className="text-[0.8125rem] text-(--btn-muted)">
            {marked.length === 0 ? (
              "Nothing private"
            ) : (
              <>
                <span className={fact}>{count}</span> of <span className={fact}>{marked.length}</span> hidden
              </>
            )}
          </p>
        </div>
        {tools?.(gone)}
        {marked.length > 0 && (
          <Button
            {...looks}
            size="small"
            variant="soft"
            icon={all ? <EyeIcon /> : <EyeOffIcon />}
            onClick={() => setGone(all ? [] : marked.map(({ id }) => id))}
          >
            {all ? "Show all" : "Hide all"}
          </Button>
        )}
      </div>
      {head?.(gone, setGone)}
      <p
        className={cn(
          "leading-[1.9] whitespace-pre-wrap text-pretty wrap-anywhere",
          variant === "card" ? "p-4" : "pt-4",
        )}
      >
        {marked.map(({ id, start, end, kind }, index) => {
          const off = gone.includes(id);
          return (
            <span key={id}>
              {text.slice(index ? marked[index - 1].end : 0, start)}
              <button
                type="button"
                aria-pressed={off}
                aria-label={off ? `${kind}, hidden` : `${kind}: ${text.slice(start, end)}`}
                onClick={() => setGone(off ? gone.filter((each) => each !== id) : [...gone, id])}
                className={cn(
                  "cursor-pointer rounded-[min(0.375rem,var(--btn-corner))] border px-1.5 leading-normal transition-colors duration-150",
                  off
                    ? "border-(--btn-solid) bg-(--btn-solid) font-mono text-[0.75rem] text-(--btn-on)"
                    : "border-(--btn-line) bg-(--btn-soft) hover:bg-(--btn-soft-hover)",
                  line,
                )}
              >
                {off ? (
                  kind
                ) : (
                  <>
                    {text.slice(start, end)}
                    <span className="ms-1.5 font-mono text-[0.75rem] text-(--btn-muted)">{kind}</span>
                  </>
                )}
              </button>
            </span>
          );
        })}
        {text.slice(marked[marked.length - 1]?.end ?? 0)}
      </p>
    </section>
  );
}
