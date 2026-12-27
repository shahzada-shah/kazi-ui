"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Input } from "../input";
import { Popover } from "../popover";
import { Textarea } from "../textarea";
import { lineInside, useStill } from "./button-parts";
import { useAsk } from "./setting-parts";
import { ChevronLeftIcon, ChevronRightIcon, FileTextIcon, HelpIcon, MessageIcon, SearchIcon } from "./signs";

export type HelpArticle = {
  id: string;
  title: string;
  /** What it says, in a line. */
  summary?: string;
  /** The whole of it. Markdown does well here. */
  body: ReactNode;
  /** Other words people may search for. */
  words?: string;
};
export type HelpBaseProps<Article extends HelpArticle = HelpArticle> = Look & {
  /** What people can read. */
  articles?: readonly Article[];
  /** What the button and the panel are called. */
  label?: string;
  /** Where it stands: where you put it, or in the corner of the page. */
  place?: "inline" | "corner";
  /** Runs with what someone wrote. With a promise it waits, and keeps the words when that fails. Without it, nobody can write. */
  onStart?: (text: string) => void | Promise<unknown>;
  /** What it says once a message is sent. */
  sentNote?: ReactNode;
  /** Whether it is open, when you keep that yourself. */
  open?: boolean;
  /** Whether it is open at the start. */
  defaultOpen?: boolean;
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Your own classes for the panel. */
  className?: string;
};

const NOTHING: readonly never[] = [];

export const ArticleRow = ({ article, onOpen }: { article: HelpArticle; onOpen: () => void }) => (
  <button
    type="button"
    data-article={article.id}
    onClick={onOpen}
    className={cn(
      "flex w-full items-start gap-2.5 rounded-[min(0.625rem,var(--btn-corner))] px-2.5 py-2 text-start transition-colors duration-150 hover:bg-(--btn-soft)",
      lineInside,
    )}
  >
    <FileTextIcon aria-hidden size={16} className="mt-0.5 shrink-0 text-(--btn-muted)" />
    <span className="grid min-w-0 flex-1 gap-0.5">
      <span className="font-medium">{article.title}</span>
      {article.summary && <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{article.summary}</span>}
    </span>
    <ChevronRightIcon aria-hidden size={14} className="mt-1 shrink-0 text-(--btn-muted) rtl:rotate-180" />
  </button>
);

export function HelpBase<Article extends HelpArticle = HelpArticle>({
  articles = NOTHING,
  label = "Help",
  place = "inline",
  onStart,
  sentNote = "Thank you. We write back by email.",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  apart = NOTHING,
  first,
  talk,
  accent,
  theme,
  motion,
  corners,
}: HelpBaseProps<Article> & {
  /** The ids that stand over the others already. */
  apart?: readonly string[];
  /** Stands over the articles while nobody searches. */
  first?: (show: (article: Article) => void) => ReactNode;
  /** Takes the place of the form to write. */
  talk?: { label: string; view: ReactNode };
}) {
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [shown, setShown] = useKept(open, defaultOpen, onOpenChange);
  const [view, setView] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, failed, ask } = useAsk();
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const article = view === null ? undefined : articles.find(({ id }) => id === view);
  const wanted = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = articles.filter(({ title, summary = "", words = "", body }) => {
    const all = `${title} ${summary} ${words} ${typeof body === "string" ? body : ""}`.toLowerCase();
    return wanted.every((word) => all.includes(word));
  });
  // The keyboard follows: into what opened, and back to where it was opened from.
  useEffect(() => {
    if (view === last.current) return;
    const from = last.current;
    last.current = view;
    const next =
      view === null
        ? box.current?.querySelector<HTMLElement>(`[data-article="${CSS.escape(from ?? "")}"], [data-write]`)
        : box.current?.querySelector<HTMLElement>(view === "write" ? "textarea, input" : "[data-view]");
    (next ?? box.current?.querySelector<HTMLElement>("[data-view]"))?.focus({ preventScroll: true });
  }, [view]);
  const send = () =>
    text.trim() &&
    !busy &&
    void ask<unknown>(
      () => onStart?.(text.trim()),
      () => {
        setText("");
        setSent(true);
      },
    );
  const top = (words: ReactNode) => (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b border-(--btn-line) ps-1.5 pe-4">
      <Button
        {...looks}
        size="small"
        variant="quiet"
        icon={<ChevronLeftIcon className="rtl:rotate-180" />}
        aria-label="Back"
        onClick={() => setView(null)}
      />
      <span className="min-w-0 truncate font-medium">{words}</span>
    </div>
  );
  const arrives =
    !still && "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0";
  const panel = (
    <div ref={box} className="flex h-[min(28rem,70dvh)] min-h-0 flex-col text-start text-sm">
      {view === null && (
        <div key="list" className={cn("flex min-h-0 flex-1 flex-col", arrives, !still && "starting:-translate-x-2")}>
          <div className="p-3">
            <Input
              {...looks}
              type="search"
              size="small"
              aria-label="Search the help"
              placeholder="Search"
              icon={<SearchIcon />}
              clearable
              value={query}
              onValueChange={setQuery}
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5 [scrollbar-width:thin]">
            {wanted.length === 0 && first?.(({ id }) => setView(id))}
            <ul aria-label="Articles" className="m-0 grid list-none p-0">
              {found
                .filter(({ id }) => wanted.length > 0 || !apart.includes(id))
                .map((each) => (
                  <li key={each.id}>
                    <ArticleRow article={each} onOpen={() => setView(each.id)} />
                  </li>
                ))}
            </ul>
            {found.length === 0 && (
              <p role="status" className="px-4 py-10 text-center text-pretty text-(--btn-muted)">
                {articles.length ? `Nothing about “${query.trim()}”` : "There is nothing to read yet"}
              </p>
            )}
          </div>
          {(onStart || talk) && (
            <div className="border-t border-(--btn-line) p-1.5">
              <button
                type="button"
                data-write=""
                onClick={() => {
                  setSent(false);
                  setView("write");
                }}
                className={cn(
                  "flex min-h-10 w-full items-center gap-2.5 rounded-[min(0.625rem,var(--btn-corner))] px-2.5 text-start font-medium transition-colors duration-150 hover:bg-(--btn-soft)",
                  lineInside,
                )}
              >
                <MessageIcon aria-hidden size={16} className="text-(--btn-muted)" />
                <span className="flex-1">{talk?.label ?? "Write to us"}</span>
                <ChevronRightIcon aria-hidden size={14} className="text-(--btn-muted) rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}
      {view !== null && (
        <div key={view} className={cn("flex min-h-0 flex-1 flex-col", arrives, !still && "starting:translate-x-2")}>
          {top(article ? "Back to all" : (talk?.label ?? "Write to us"))}
          {article ? (
            <article
              data-view=""
              tabIndex={-1}
              aria-label={article.title}
              className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6 outline-none [scrollbar-width:thin]"
            >
              <h3 className="mb-2 text-base font-semibold tracking-[-0.01em] text-balance">{article.title}</h3>
              <div className="grid gap-3 leading-relaxed text-pretty text-(--btn-muted)">{article.body}</div>
            </article>
          ) : talk ? (
            talk.view
          ) : sent ? (
            <div
              data-view=""
              tabIndex={-1}
              className="grid flex-1 place-content-center justify-items-center gap-3 px-6 text-center outline-none"
            >
              <p role="status" className="text-pretty">
                {sentNote}
              </p>
              <Button {...looks} size="small" variant="soft" onClick={() => setSent(false)}>
                Write again
              </Button>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
              <Textarea
                {...looks}
                label="What do you need?"
                rows={6}
                maxRows={10}
                value={text}
                onValueChange={setText}
                onSend={send}
                disabled={busy}
                error={failed ? "That did not work. Your words are still here." : undefined}
              />
              <div className="flex justify-end">
                <Button {...looks} size="small" busy={busy} disabled={!text.trim()} onClick={send}>
                  Send
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
  const opener = (
    <Popover
      {...looks}
      label={label}
      align="end"
      side={place === "corner" ? "top" : undefined}
      open={shown}
      onOpenChange={setShown}
      content={panel}
      className={cn("w-88 max-w-[calc(100vw-1.5rem)] flex-col overflow-clip p-0 open:flex", className)}
    >
      <Button {...looks} variant={place === "corner" ? "solid" : "outline"} icon={<HelpIcon />}>
        {label}
      </Button>
    </Popover>
  );
  return place === "corner" ? (
    <div data-kazi="" className="fixed end-4 bottom-4 z-40">
      {opener}
    </div>
  ) : (
    opener
  );
}
