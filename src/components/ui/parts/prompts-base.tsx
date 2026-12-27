"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { Input } from "../input";
import { lineInside } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { dress, panel } from "./dress";
import { SearchIcon } from "./signs";

export type PromptTemplate = {
  id: string;
  title: string;
  /** The words. What stands in two braces, such as `{{pier}}`, is left to fill in. */
  text: string;
  category?: string;
};

export type PromptsBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What people can start from. */
    prompts?: readonly PromptTemplate[];
    /** The ids of the ones that were used last. They stand first. */
    recent?: readonly string[];
    /** Runs with the words when someone takes one. */
    onInsert?: (text: string, prompt: PromptTemplate) => void;
    /** What the button says. */
    insertLabel?: string;
    /** What it is, for screen readers. */
    label?: string;
    /** A panel with a line around it, or without one for inside a Dialog. */
    variant?: "card" | "plain";
    /** How high the list is. */
    height?: string;
  };

const blank = /\{\{\s*([^{}]+?)\s*\}\}/g;
/** The names that are left to fill in. */
export const blanksOf = (text: string) => [...new Set([...text.matchAll(blank)].map(([, name]) => name))];
/** Fills in what is known, and leaves the rest as it was. */
export const fillBlanks = (text: string, words: Readonly<Record<string, string>>) =>
  text.replace(blank, (all, name: string) => words[name] || all);

export function PromptsBase({
  prompts = [],
  recent = [],
  onInsert,
  insertLabel = "Use this",
  label = "Prompts",
  variant = "card",
  height = "20rem",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  first,
  rowEnd,
  fill,
  words,
  ...props
}: PromptsBaseProps & {
  /** A group that stands before the others. */
  first?: { title: string; ids: readonly string[] };
  /** Stands at the end of a row, beside it and not inside. */
  rowEnd?: (prompt: PromptTemplate) => ReactNode;
  /** Stands between the words and the button. */
  fill?: (prompt: PromptTemplate, blanks: readonly string[]) => ReactNode;
  /** What was filled in so far. */
  words?: (prompt: PromptTemplate) => Readonly<Record<string, string>>;
}) {
  const looks = { accent, theme, motion, corners };
  const base = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [picked, setPicked] = useState("");
  const categories = [...new Set(prompts.map((prompt) => prompt.category).filter((each) => each !== undefined))];
  const parts = query.trim().toLowerCase().split(/\s+/);
  const shown = prompts.filter(
    (prompt) =>
      (!category || prompt.category === category) &&
      parts.every((part) => `${prompt.title} ${prompt.text} ${prompt.category ?? ""}`.toLowerCase().includes(part)),
  );
  const taken = new Set<string>();
  const take = (title: string, list: readonly PromptTemplate[]) => {
    const fresh = list.filter(({ id }) => !taken.has(id));
    fresh.forEach(({ id }) => taken.add(id));
    return { title, prompts: fresh };
  };
  const byId = (ids: readonly string[]) =>
    ids.map((id) => shown.find((prompt) => prompt.id === id)).filter((prompt) => prompt !== undefined);
  const groups = [
    take(first?.title ?? "", byId(first?.ids ?? [])),
    take("Used last", byId(recent)),
    ...(categories.length > 1
      ? categories.map((name) =>
          take(
            name,
            shown.filter((prompt) => prompt.category === name),
          ),
        )
      : []),
    take(categories.length > 1 ? "Others" : "All", shown),
  ].filter((group) => group.prompts.length > 0);
  const now = shown.find(({ id }) => id === picked) ?? groups[0]?.prompts[0];
  const filled = now ? fillBlanks(now.text, words?.(now) ?? {}) : "";
  const insert = () => now && onInsert?.(filled, now);
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && panel,
        "@container w-full min-w-0 text-start text-sm",
      )}
    >
      <div className="flex items-center gap-1 border-b border-(--btn-line) p-2">
        <Input
          {...looks}
          type="search"
          size="small"
          aria-label={`Search ${label.toLowerCase()}`}
          placeholder="Search"
          icon={<SearchIcon />}
          clearable
          value={query}
          onValueChange={setQuery}
          className="min-w-0 flex-1"
        />
        {categories.length > 1 && (
          <ChoiceMenu
            looks={looks}
            label="Category"
            value={category}
            choices={[{ value: "", label: "All" }, ...categories.map((each) => ({ value: each, label: each }))]}
            onChoose={setCategory}
          />
        )}
      </div>
      <div className="grid @lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div
          onKeyDown={(event) => {
            if (!(event.target as HTMLElement).matches("[data-item]")) return;
            const next = rove(event);
            if (next) setPicked(next);
          }}
          className="min-h-0 overflow-y-auto border-(--btn-line) p-1 [scrollbar-width:thin] @max-lg:max-h-44 @max-lg:border-b @lg:border-e"
          style={{ height }}
        >
          {groups.map(({ title, prompts: each }) => (
            <div key={title} role="group" aria-label={title} className="not-first:mt-2">
              <p aria-hidden className="px-2.5 py-1.5 text-[0.75rem] text-(--btn-muted)">
                {title}
              </p>
              {each.map((prompt) => (
                <div
                  key={prompt.id}
                  className={cn(
                    "group/prompt flex items-center rounded-[min(0.5rem,var(--btn-corner))] transition-colors duration-150 hover:bg-(--btn-soft)",
                    prompt === now && "bg-(--btn-soft)",
                  )}
                >
                  <button
                    type="button"
                    data-item={prompt.id}
                    aria-pressed={prompt === now}
                    aria-controls={`${base}-now`}
                    tabIndex={prompt === now ? 0 : -1}
                    onClick={() => setPicked(prompt.id)}
                    onDoubleClick={insert}
                    className={cn(
                      "min-w-0 flex-1 cursor-pointer truncate rounded-[inherit] px-2.5 py-1.5 text-start",
                      prompt === now && "font-medium",
                      lineInside,
                    )}
                  >
                    {prompt.title}
                  </button>
                  {rowEnd?.(prompt)}
                </div>
              ))}
            </div>
          ))}
          {shown.length === 0 && (
            <p className="px-2.5 py-8 text-center text-(--btn-muted)">
              {prompts.length ? "No prompt fits" : "There are no prompts yet"}
            </p>
          )}
        </div>
        {now && (
          <div id={`${base}-now`} role="region" aria-label={now.title} className="flex min-w-0 flex-col gap-4 p-4">
            <h3 className="text-base font-semibold tracking-[-0.01em]">{now.title}</h3>
            <p
              tabIndex={0}
              className={cn(
                "min-h-0 flex-1 overflow-y-auto leading-relaxed whitespace-pre-wrap text-pretty wrap-anywhere [scrollbar-width:thin]",
                lineInside,
              )}
              style={{ maxHeight: height }}
            >
              {filled.split(blank).map((part, index) =>
                index % 2 ? (
                  <span key={index} className="rounded-[0.25rem] bg-(--btn-on-soft) px-1 font-mono text-[0.8125rem]">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </p>
            {fill?.(now, blanksOf(now.text))}
            <Button {...looks} size="small" className="self-end" onClick={insert}>
              {insertLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
