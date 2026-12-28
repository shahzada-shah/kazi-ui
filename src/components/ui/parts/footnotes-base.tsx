"use client";

import { onScreen } from "@/lib/on-screen";
import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Aside } from "./article-parts";
import { fact, line } from "./button-parts";
import { dress } from "./dress";

export type FootnotesBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The text. Write `[1]` where the first note belongs. */
    children?: ReactNode;
    /** The notes, in order. */
    notes?: readonly ReactNode[];
    /** What stands over the list of notes. */
    label?: string;
    /** Lists all notes under the text too, for print and for reading them in one go. */
    list?: boolean;
  };

const NONE: readonly ReactNode[] = [];

export function FootnotesBase({
  children,
  notes = NONE,
  label = "Notes",
  list = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  text,
  margin,
  beside = false,
  ...props
}: FootnotesBaseProps & {
  text?: Ref<HTMLDivElement>;
  /** Stands beside the text. */
  margin?: ReactNode;
  /** The notes are in the margin, so a mark does not open one. */
  beside?: boolean;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const shape =
    "px-px align-super font-mono text-[0.6875em] leading-none font-medium text-(--btn-muted) no-underline transition-colors duration-150 hover:text-(--btn-text) aria-expanded:text-(--btn-text) tabular-nums";
  const mark = (words: string) =>
    words.split(/\s*\[(\d+)\]/).map((part, index) => {
      if (index % 2 === 0) return part;
      const number = Number(part);
      const note = notes[number - 1];
      if (note === undefined) return null;
      return (
        <span key={index} id={`${id}-at-${number}`} data-note={number} tabIndex={-1} className="outline-none">
          {beside ? (
            <span className={shape}>{number}</span>
          ) : (
            <Aside
              words={number}
              note={note}
              label={`Note ${number}`}
              looks={looks}
              className={cn(shape, "relative after:absolute after:-inset-2")}
            />
          )}
        </span>
      );
    });
  // Text inside other elements counts too.
  const walk = (node: ReactNode): ReactNode =>
    Children.map(node, (each) => {
      if (typeof each === "string") return mark(each);
      if (!isValidElement(each)) return each;
      const { children: inner } = (each as ReactElement<{ children?: ReactNode }>).props;
      return inner === undefined || typeof inner === "function" ? each : cloneElement(each, undefined, walk(inner));
    });
  return (
    <div {...props} {...dress({ ...looks, className, style }, "relative w-full min-w-0 text-start text-[0.9375rem]")}>
      <div ref={text} className={cn("grid gap-4 leading-[1.65] text-pretty", beside && "pe-[calc(13rem+2rem)]")}>
        {walk(children)}
      </div>
      {margin}
      {list && !beside && notes.length > 0 && (
        <section aria-labelledby={`${id}-label`} className="mt-8 border-t border-(--btn-line) pt-4">
          <p id={`${id}-label`} className="mb-2 text-[0.8125rem] font-medium">
            {label}
          </p>
          <ol
            ref={onScreen}
            role="list"
            className="kazi-list m-0 grid list-none gap-1.5 p-0 text-[0.8125rem] leading-relaxed text-(--btn-muted)"
          >
            {notes.map((note, index) => (
              <li key={index} className="flex items-baseline gap-3">
                <a
                  href={`#${id}-at-${index + 1}`}
                  aria-label={`Back to where note ${index + 1} is`}
                  onClick={(event) => {
                    const place = document.getElementById(`${id}-at-${index + 1}`);
                    if (!place) return;
                    event.preventDefault();
                    place.scrollIntoView?.({ block: "center" });
                    (place.querySelector("button") ?? place).focus({ preventScroll: true });
                  }}
                  className={cn(
                    "min-w-4 shrink-0 text-inherit no-underline hover:text-(--btn-text) hover:underline",
                    fact,
                    "leading-[inherit]",
                    line,
                  )}
                >
                  {index + 1}
                </a>
                <div className="min-w-0 flex-1 text-pretty">{note}</div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
