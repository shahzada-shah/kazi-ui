"use client";

import { onScreen } from "@/lib/on-screen";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Textarea } from "../textarea";
import { fact, useStill } from "./button-parts";
import { dress } from "./dress";
import { Reveal } from "./reveal";
import { CheckIcon } from "./signs";

export type ThreadComment = {
  id: string;
  /** Who wrote it. */
  author: string;
  text: ReactNode;
  /** When, in your words, such as "9:40" or "Yesterday". */
  time?: string;
  /** The same for a computer, such as `2027-05-04T09:40`. */
  dateTime?: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** What people answered, and what they answered to that. */
  replies?: readonly ThreadComment[];
};

const words = {
  reply: "Reply",
  send: "Send",
  cancel: "Cancel",
  write: "Write a comment",
  answer: (name: string) => `Reply to ${name}`,
  resolve: "Resolve",
  reopen: "Reopen",
  resolved: "Resolved",
  now: "Now",
  failed: "That did not work. Try again.",
};

export type ThreadBaseProps = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** The comments, when you keep them yourself. */
    comments?: readonly ThreadComment[];
    /** The comments at the start. */
    defaultComments?: readonly ThreadComment[];
    /** Runs with a new one, and the id of what it answers. With a promise it waits, and keeps the words when that fails. */
    onSend?: (text: string, replyTo?: string) => void | Promise<unknown>;
    /** Whose words the new ones are. */
    me?: string;
    /** What it is about. */
    title?: ReactNode;
    /** Whether it is settled, when you keep that yourself. */
    resolved?: boolean;
    defaultResolved?: boolean;
    onResolvedChange?: (resolved: boolean) => void;
    /** Takes away the ways to write, so it can only be read. */
    readOnly?: boolean;
    /** A surface with a line around it, or nothing. */
    variant?: "card" | "plain";
    /** Your own words for the buttons and messages. */
    labels?: Partial<typeof words>;
  };

const NONE: readonly ThreadComment[] = [];
/** Puts a comment at the end, or under the one it answers. */
const put = (list: readonly ThreadComment[], next: ThreadComment, under?: string): readonly ThreadComment[] =>
  under === undefined
    ? [...list, next]
    : list.map((each) =>
        each.id === under
          ? { ...each, replies: [...(each.replies ?? []), next] }
          : each.replies
            ? { ...each, replies: put(each.replies, next, under) }
            : each,
      );

export function ThreadBase({
  comments,
  defaultComments = NONE,
  onSend,
  me = "You",
  title = "Comments",
  resolved,
  defaultResolved = false,
  onResolvedChange,
  readOnly = false,
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  under,
  tools,
  ...props
}: ThreadBaseProps & {
  /** Stands under a comment, beside the button to answer it. */
  under?: (comment: ThreadComment) => ReactNode;
  /** Stands at the top, before the button that settles it. */
  tools?: ReactNode;
}) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [list, setList] = useKept(comments, defaultComments);
  const [settled, setSettled] = useKept(resolved, defaultResolved, onResolvedChange);
  const [answering, setAnswering] = useState<string | null>(null);
  const count = useRef(0);

  const stop = (to: string) => {
    setAnswering(null);
    document.getElementById(`${id}-to-${to}`)?.focus({ preventScroll: true });
  };
  const send = async (text: string, to?: string) => {
    await onSend?.(text, to);
    if (!comments) setList(put(list, { id: `${id}-${count.current++}`, author: me, text, time: say.now }, to));
    if (to) stop(to);
  };
  const draw = (items: readonly ThreadComment[], depth: number) => (
    <ul
      ref={onScreen}
      role="list"
      className={cn(
        "kazi-list grid list-none gap-4",
        depth > 0 && "mt-4",
        depth === 1 && "border-s border-(--btn-line) ps-4",
      )}
    >
      {items.map((comment) => (
        <li key={comment.id}>
          <article aria-label={comment.author} className="flex min-w-0 gap-2.5">
            <Avatar {...looks} name={comment.author} src={comment.avatar} size={depth ? 24 : 28} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 leading-6">
                <span className="font-medium">{comment.author}</span>
                {comment.time && (
                  <time dateTime={comment.dateTime} className={cn("text-(--btn-muted)", fact)}>
                    {comment.time}
                  </time>
                )}
              </p>
              <div className="leading-normal text-pretty wrap-break-word whitespace-pre-line">{comment.text}</div>
              {(under || !(readOnly || settled)) && (
                <div className="-ms-2 mt-1 flex flex-wrap items-center gap-1 empty:hidden">
                  {!readOnly && !settled && (
                    <Button
                      {...looks}
                      id={`${id}-to-${comment.id}`}
                      size="small"
                      variant="quiet"
                      className="h-7 px-2 text-(--btn-muted)"
                      aria-expanded={answering === comment.id}
                      aria-label={say.answer(comment.author)}
                      onClick={() => setAnswering(answering === comment.id ? null : comment.id)}
                    >
                      {say.reply}
                    </Button>
                  )}
                  {under?.(comment)}
                </div>
              )}
              {answering === comment.id && !settled && (
                <Composer
                  looks={looks}
                  say={say}
                  label={say.answer(comment.author)}
                  focus
                  onSend={(text) => send(text, comment.id)}
                  onCancel={() => stop(comment.id)}
                />
              )}
              {depth === 0 && comment.replies && comment.replies.length > 0 && draw(comment.replies, 1)}
            </div>
          </article>
          {/* From the second answer on they stay in one line, so a phone has room for the words. */}
          {depth > 0 && comment.replies && comment.replies.length > 0 && draw(comment.replies, depth + 1)}
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      {...dress(
        { ...looks, className, style },
        "w-full min-w-0 text-start text-sm",
        variant === "card" && "rounded-(--btn-round) border border-(--btn-line) bg-(--btn-sheet) p-4",
      )}
    >
      <div className="flex min-h-8 items-center gap-2">
        <h3 id={`${id}-title`} className="min-w-0 truncate font-semibold tracking-[-0.005em]">
          {title}
        </h3>
        <span role="status" className="text-[0.8125rem] text-(--btn-muted)">
          {settled ? (
            <span className="inline-flex items-center gap-1">
              <CheckIcon size="0.875rem" />
              {say.resolved}
            </span>
          ) : (
            ""
          )}
        </span>
        <span className="ms-auto flex shrink-0 items-center gap-1">
          {tools}
          {!readOnly && (settled || list.length > 0) && (
            <Button {...looks} size="small" variant={settled ? "quiet" : "soft"} onClick={() => setSettled(!settled)}>
              {settled ? say.reopen : say.resolve}
            </Button>
          )}
        </span>
      </div>
      {list.length > 0 && <div className={cn("mt-3", settled && "text-(--btn-muted)")}>{draw(list, 0)}</div>}
      {!readOnly && (
        <Reveal open={!settled} still={still}>
          <Composer looks={looks} say={say} label={say.write} onSend={(text) => send(text)} />
        </Reveal>
      )}
    </section>
  );
}

function Composer({
  looks,
  say,
  label,
  focus = false,
  onSend,
  onCancel,
}: {
  looks: Look;
  say: typeof words;
  label: string;
  focus?: boolean;
  onSend: (text: string) => Promise<unknown>;
  onCancel?: () => void;
}) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focus) field.current?.focus({ preventScroll: true });
  }, [focus]);
  const go = async () => {
    if (!text.trim() || state === "busy") return;
    setState("busy");
    try {
      await onSend(text.trim());
      setText("");
      setState("ready");
    } catch {
      setState("failed");
    }
  };
  return (
    <div
      className="mt-3"
      onKeyDown={(event) => event.key === "Escape" && onCancel && (event.stopPropagation(), onCancel())}
    >
      <Textarea
        {...looks}
        ref={field}
        aria-label={label}
        placeholder={label}
        rows={1}
        size="small"
        value={text}
        onValueChange={setText}
        onSend={go}
        error={state === "failed" ? say.failed : undefined}
        disabled={state === "busy"}
      />
      {(text.trim() || onCancel) && (
        <div className="mt-2 flex justify-end gap-2">
          {onCancel && (
            <Button {...looks} size="small" variant="quiet" onClick={onCancel}>
              {say.cancel}
            </Button>
          )}
          <Button {...looks} size="small" busy={state === "busy"} disabled={!text.trim()} onClick={go}>
            {say.send}
          </Button>
        </div>
      )}
    </div>
  );
}
