"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { rove } from "@/lib/rove";
import { Checkbox } from "../checkbox";
import { CommentThread } from "../comment-thread";
import { fact, lineInside } from "./button-parts";
import { DiffBase } from "./diff-base";
import { Nothing, SettingCard, type SettingCardProps } from "./setting-parts";
import { MessagePlusIcon } from "./signs";
import { changes, type Change } from "./text-diff";
import type { ThreadComment } from "./thread-base";

export type ReviewFile = { /** Its path. */ name: string; before?: string; after?: string };
export type ReviewThread = {
  id: string;
  /** The name of the file. */
  file: string;
  /** The line in the new text, or in the old one for a line that was removed. */
  line: number;
  /** For a line that was removed. */
  old?: boolean;
  comments?: readonly ThreadComment[];
  resolved?: boolean;
};
export type ReviewBaseProps<Thread extends ReviewThread = ReviewThread> = SettingCardProps & {
  /** What changed. */
  files?: readonly ReviewFile[];
  /** The names of the files someone has seen, when you keep them yourself. */
  viewed?: readonly string[];
  /** The names of the files someone has seen, at the start. */
  defaultViewed?: readonly string[];
  /** Runs with the names after every change. */
  onViewedChange?: (names: readonly string[]) => void;
  /** What was said about lines. */
  threads?: readonly Thread[];
  /** Runs with a new comment: on a line, or in a thread that is there. With a promise it waits. */
  onComment?: (
    text: string,
    at: { file: string; line: number; old: boolean; threadId?: string; replyTo?: string },
  ) => void | Promise<unknown>;
  /** Runs when a thread is settled, or opened again. */
  onResolvedChange?: (threadId: string, resolved: boolean) => void;
  /** Whose words the new comments are. */
  me?: string;
};

const NOTHING: readonly never[] = [];
/** The name of a line, whichever side it is on. */
const spot = (line: Change) => (line.kind === "removed" ? `old-${line.was}` : `new-${line.is}`);

export function ReviewBase<Thread extends ReviewThread = ReviewThread>({
  title = "Changes",
  files = NOTHING,
  viewed,
  defaultViewed = NOTHING,
  onViewedChange,
  threads = NOTHING,
  onComment,
  onResolvedChange,
  me = "You",
  end,
  inThread,
  ...props
}: ReviewBaseProps<Thread> & {
  /** Stands at the end of the title. */
  end?: (seen: readonly string[], show: (name: string) => void, file: string) => ReactNode;
  /** Stands over a thread. */
  inThread?: (thread: Thread, file: ReviewFile) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [seen, setSeen] = useKept(viewed, defaultViewed, onViewedChange);
  const [open, setOpen] = useState(files[0]?.name ?? "");
  const [writing, setWriting] = useState<string | null>(null);
  const [stop, setStop] = useState<string | null>(null);
  const [mine, setMine] = useState<Readonly<Record<string, readonly ThreadComment[]>>>({});
  const made = useRef(0);
  const file = files.find(({ name }) => name === open) ?? files[0];
  const here = threads.filter((thread) => thread.file === file?.name);
  const at = (line: Change) => here.filter((thread) => `${thread.old ? "old" : "new"}-${thread.line}` === spot(line));
  const show = (name: string) => {
    setOpen(name);
    setWriting(null);
    setStop(null);
  };
  const walk = (event: KeyboardEvent<HTMLElement>) => {
    if (!(event.target as HTMLElement).matches("[data-item]") || !/Up|Down|Home|End/.test(event.key)) return;
    const next = rove(event);
    if (next) setStop(next);
  };
  const first = file ? changes(file.before ?? "", file.after ?? "").find(({ kind }) => kind !== "same") : undefined;
  return (
    <SettingCard
      {...props}
      title={title}
      name="Changes"
      end={end?.(seen, show, file?.name ?? "")}
      className={cn("@container", props.className)}
    >
      {!file && <Nothing>Nothing changed</Nothing>}
      {file && (
        <div className="grid grid-cols-[minmax(0,1fr)] border-t border-(--btn-line) @2xl:grid-cols-[14rem_minmax(0,1fr)]">
          <ul
            ref={onScreen}
            aria-label="Files"
            className="kazi-list m-0 max-h-48 list-none overflow-y-auto p-1.5 [scrollbar-width:thin] @2xl:max-h-none @2xl:border-e @2xl:border-(--btn-line)"
          >
            {files.map(({ name }) => {
              const on = name === file.name;
              const talks = threads.filter((thread) => thread.file === name && !thread.resolved).length;
              const cut = name.lastIndexOf("/") + 1;
              return (
                <li
                  key={name}
                  className={cn(
                    "flex items-center gap-1 rounded-[min(0.5rem,var(--btn-corner))] ps-2.5 transition-colors duration-150",
                    on ? "bg-(--btn-soft)" : "hover:bg-(--btn-soft)",
                  )}
                >
                  <Checkbox
                    {...looks}
                    size="small"
                    aria-label={`Seen ${name}`}
                    checked={seen.includes(name)}
                    onCheckedChange={(done) => setSeen(done ? [...seen, name] : seen.filter((one) => one !== name))}
                  />
                  <button
                    type="button"
                    aria-current={on || undefined}
                    onClick={() => show(name)}
                    title={name}
                    className={cn(
                      "flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-[inherit] px-1.5 text-start",
                      lineInside,
                    )}
                  >
                    <span className="grid min-w-0 flex-1 py-1">
                      <span
                        className={cn(
                          "truncate font-mono text-[0.8125rem] transition-colors duration-150",
                          seen.includes(name) && !on && "text-(--btn-muted)",
                        )}
                      >
                        {name.slice(cut)}
                      </span>
                      {cut > 0 && (
                        <span className="truncate font-mono text-[0.6875rem] text-(--btn-muted)">
                          {name.slice(0, cut - 1)}
                        </span>
                      )}
                    </span>
                    {talks > 0 && (
                      <span
                        className={cn(
                          "shrink-0 rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-soft-hover) px-1.5 text-[0.75rem]",
                          fact,
                        )}
                      >
                        <span className="sr-only">Open threads: </span>
                        {talks}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="min-w-0 border-t border-(--btn-line) @2xl:border-t-0" onKeyDown={walk}>
            <DiffBase
              {...looks}
              key={file.name}
              className="rounded-none border-0"
              size="small"
              file={file.name}
              before={file.before}
              after={file.after}
              gutter={
                onComment
                  ? (line) => {
                      const name = spot(line);
                      const shown = line.kind === "removed" ? `the old line ${line.was}` : `line ${line.is}`;
                      return (
                        <button
                          type="button"
                          data-item={name}
                          tabIndex={(stop ?? (first && spot(first))) === name ? 0 : -1}
                          aria-label={`Comment on ${shown}`}
                          onClick={() => {
                            setStop(name);
                            setWriting(writing === name ? null : name);
                          }}
                          className={cn(
                            "absolute start-0.5 top-0 z-1 grid h-full w-6 place-items-center font-sans opacity-0 focus-visible:opacity-100 [tr:hover>td>&]:opacity-100 [@media(hover:none)]:opacity-40",
                            writing === name && "opacity-100",
                          )}
                        >
                          <span className="grid size-5 place-items-center rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-live-solid) text-(--btn-live-on)">
                            <MessagePlusIcon size={12} />
                          </span>
                        </button>
                      );
                    }
                  : undefined
              }
              under={(line) => {
                const name = spot(line);
                const talks = at(line);
                const place = {
                  file: file.name,
                  line: (line.kind === "removed" ? line.was : line.is) ?? 0,
                  old: line.kind === "removed",
                };
                const kept = mine[`${file.name} ${name}`] ?? NOTHING;
                const fresh = writing === name || (kept.length > 0 && talks.length === 0);
                if (!talks.length && !fresh) return null;
                return (
                  <div className="grid gap-2 border-y border-(--btn-line) bg-(--btn-panel) p-3 font-sans whitespace-normal">
                    {talks.map((thread) => (
                      <div key={thread.id} className="grid gap-2">
                        {inThread?.(thread, file)}
                        <CommentThread
                          {...looks}
                          title={`${place.old ? "Old line" : "Line"} ${place.line}`}
                          me={me}
                          readOnly={!onComment}
                          defaultComments={thread.comments}
                          resolved={thread.resolved}
                          onResolvedChange={(done) => onResolvedChange?.(thread.id, done)}
                          onSend={
                            onComment &&
                            ((text, replyTo) => onComment(text, { ...place, threadId: thread.id, replyTo }))
                          }
                        />
                      </div>
                    ))}
                    {fresh && (
                      <div
                        onKeyDown={(event) => {
                          if (event.key === "Escape" && kept.length === 0) {
                            event.stopPropagation();
                            setWriting(null);
                            event.currentTarget
                              .closest("figure")
                              ?.querySelector<HTMLElement>(`[data-item="${name}"]`)
                              ?.focus();
                          }
                        }}
                      >
                        <CommentThread
                          {...looks}
                          title={`${place.old ? "Old line" : "Line"} ${place.line}`}
                          me={me}
                          comments={kept}
                          onSend={async (text) => {
                            await onComment?.(text, place);
                            setMine((all) => ({
                              ...all,
                              [`${file.name} ${name}`]: [
                                ...(all[`${file.name} ${name}`] ?? []),
                                { id: `mine-${made.current++}`, author: me, text, time: "Now" },
                              ],
                            }));
                            setWriting(null);
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              }}
            />
          </div>
        </div>
      )}
    </SettingCard>
  );
}
