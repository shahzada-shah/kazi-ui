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
} from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./button-parts";
import { ExternalLinkIcon } from "./signs";
import { dress } from "./dress";

export type CitationSource = {
  title: string;
  href?: string;
  /** Where it is from, or when. */
  detail?: string;
};

export type CitationsBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The text. Write `[1]` where the first source belongs, and `[1, 3]` for two of them. */
    children?: ReactNode;
    /** The sources, in order. A number without a source is left out. */
    sources?: readonly CitationSource[];
    /** What stands over the sources. */
    label?: string;
  };

const NONE: readonly CitationSource[] = [];

export function CitationsBase({
  children,
  sources = NONE,
  label = "Sources",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  list,
  onSeek,
  ...props
}: CitationsBaseProps & {
  /** Draws the sources. It gets the id each one needs, by its number, so the text can lead to it. */
  list?: (idOf: (number: number) => string, labelId: string) => ReactNode;
  /** Runs before a source is looked for, so it can come out first. */
  onSeek?: (number: number) => void;
}) {
  const id = useId();
  const mark = (text: string) =>
    text.split(/(\s*\[\d+(?:\s*,\s*\d+)*\])/).map((part, index) => {
      if (index % 2 === 0) return part;
      const numbers = [...new Set(part.match(/\d+/g)!.map(Number))].filter((number) => sources[number - 1]);
      return numbers.map((number) => (
        <a
          key={`${index}-${number}`}
          href={`#${id}-${number}`}
          aria-label={`Source ${number}: ${sources[number - 1].title}`}
          title={sources[number - 1].title}
          onClick={(event) => {
            const go = () => {
              const row = document.getElementById(`${id}-${number}`);
              row?.focus();
              row?.scrollIntoView?.({ block: "nearest" });
              return row;
            };
            event.preventDefault();
            onSeek?.(number);
            if (!go()) requestAnimationFrame(go);
          }}
          className={cn(
            "mx-0.5 inline-grid h-4 min-w-4 place-items-center rounded-[min(0.25rem,var(--btn-corner))] bg-(--btn-soft) px-1 align-[0.15em] font-mono text-[0.6875rem] leading-none text-(--btn-muted) no-underline tabular-nums transition-colors duration-150 hover:bg-(--btn-soft-hover) hover:text-(--btn-text)",
            line,
          )}
        >
          {number}
        </a>
      ));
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
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      <div className="leading-relaxed text-pretty">{walk(children)}</div>
      {sources.length > 0 && (
        <div className="mt-4 border-t border-(--btn-line) pt-3">
          <p id={`${id}-label`} className="mb-1 text-[0.8125rem] font-medium text-(--btn-muted)">
            {label}
          </p>
          {list?.((number) => `${id}-${number}`, `${id}-label`) ?? (
            <ol ref={onScreen} aria-labelledby={`${id}-label`} className="kazi-list -mx-2">
              {sources.map(({ title, href, detail }, index) => (
                <li
                  key={index}
                  id={`${id}-${index + 1}`}
                  tabIndex={-1}
                  className="flex min-w-0 items-baseline gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2 py-1 outline-none focus:bg-(--btn-soft)"
                >
                  <span aria-hidden className="shrink-0 font-mono text-[0.75rem] text-(--btn-muted) tabular-nums">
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
                        {title}
                        <ExternalLinkIcon size={12} className="ms-1 inline align-[-0.1em] text-(--btn-muted)" />
                        <span className="sr-only"> (opens a new tab)</span>
                      </a>
                    ) : (
                      title
                    )}
                    {detail && <span className="ms-2 text-(--btn-muted)">{detail}</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
