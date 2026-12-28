"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Rating } from "../rating";
import { Textarea } from "../textarea";
import { CheckIcon } from "./signs";
import { dress, panel } from "./dress";

export type FeedbackAnswer = { rating: number; comment: string };

export type FeedbackBaseProps = Omit<ComponentProps<"form">, "children" | "title" | "onSubmit"> &
  Look & {
    /** What is asked. */
    title?: string;
    /** Runs with the stars and the words. While it works, the button waits. If it fails, people can try again. */
    onSend?: (answer: FeedbackAnswer) => void | Promise<unknown>;
    /** How many stars there are. */
    max?: number;
    /** Leaves out the field for words. */
    hideComment?: boolean;
    /** What stands above the field for words. */
    commentLabel?: string;
    /** What the empty field says. */
    placeholder?: string;
    /** What the button says. */
    sendLabel?: string;
    /** What it says once it is sent. */
    sentTitle?: string;
    /** What it says once it was sent. */
    sentLabel?: ReactNode;
    /** What it says when sending failed. */
    failedLabel?: string;
    /** A panel with a line around it, or only what is in it. */
    variant?: "card" | "plain";
  };

export function FeedbackBase({
  title = "How was it?",
  onSend,
  max = 5,
  hideComment = false,
  commentLabel = "Anything else?",
  placeholder,
  sendLabel = "Send",
  sentTitle = "Thank you",
  sentLabel = "We read every one of them.",
  failedLabel = "That did not work. Try again.",
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  more,
  ...props
}: FeedbackBaseProps & {
  /** Stands after the stars. */
  more?: (stars: number) => ReactNode;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"open" | "busy" | "failed" | "sent">("open");
  const done = useRef<HTMLDivElement>(null);
  const sent = state === "sent";
  // The button is gone, so the focus goes to what took its place.
  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);
  return (
    <form
      aria-labelledby={`${id}-name`}
      {...props}
      onSubmit={async (event) => {
        event.preventDefault();
        if (!stars || state === "busy") return;
        try {
          const working = onSend?.({ rating: stars, comment: comment.trim() });
          if (working) {
            setState("busy");
            await working;
          }
          setState("sent");
        } catch {
          setState("failed");
        }
      }}
      {...dress(
        { ...looks, className, style },
        "w-full min-w-0 text-start text-sm",
        variant === "card" && cn(panel, "p-5"),
      )}
    >
      {sent ? (
        <div ref={done} tabIndex={-1} role="status" className="flex gap-3 outline-none">
          <span className="grid size-8 shrink-0 place-items-center rounded-(--btn-corner) bg-(--btn-live-solid) text-(--btn-live-on)">
            <CheckIcon size={16} weight="bold" />
          </span>
          <div>
            <p id={`${id}-name`} className="font-medium">
              {sentTitle}
            </p>
            <p className="text-(--btn-muted)">{sentLabel}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <p id={`${id}-name`} className="text-base font-medium">
            {title}
          </p>
          <Rating {...looks} aria-label={title} size="large" max={max} value={stars} onValueChange={setStars} />
          {stars > 0 && more?.(stars)}
          {!hideComment && (
            <Textarea
              {...looks}
              label={commentLabel}
              placeholder={placeholder}
              rows={2}
              value={comment}
              onValueChange={setComment}
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button {...looks} type="submit" disabled={!stars} busy={state === "busy"}>
              {sendLabel}
            </Button>
            <span role="alert" className="text-[0.8125rem] text-(--btn-red)">
              {state === "failed" && failedLabel}
            </span>
          </div>
        </div>
      )}
    </form>
  );
}
