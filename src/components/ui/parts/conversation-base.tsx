"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { ChatBubble, type ChatBubbleProps } from "../chat-bubble";
import { dress } from "./dress";

export type ConversationMessage = {
  id: string;
  /** Who wrote it. */
  from: string;
  /** What it says. */
  text: ReactNode;
  /** When, as people read it. */
  time?: string;
  /** The same for machines, such as `"2026-06-24T09:20"`. */
  dateTime?: string;
  /** How far one of your own has come. */
  state?: ChatBubbleProps["state"];
};

export type ConversationBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The messages, the oldest first. */
    messages?: readonly ConversationMessage[];
    /** Whose side it is. Their messages stand at the end. */
    me?: string;
    /** The picture of someone, such as an Avatar. */
    avatar?: (from: string) => ReactNode;
    /** How the messages look, as in Chat Bubble. */
    variant?: ChatBubbleProps["variant"];
    /** How large the messages are. */
    size?: ChatBubbleProps["size"];
    /** What it is, for screen readers. */
    label?: string;
  };

const NONE: readonly ConversationMessage[] = [];

export function ConversationBase({
  messages = NONE,
  me = "You",
  avatar,
  variant,
  size,
  label = "Conversation",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  before,
  after,
  ...props
}: ConversationBaseProps & {
  /** Stands before a message. The messages around it are then two groups. */
  before?: (message: ConversationMessage, last?: ConversationMessage) => ReactNode;
  /** Stands after the last one. */
  after?: ReactNode;
}) {
  const looks = { theme, motion, corners, accent };
  const heads = messages.map((message, index) => before?.(message, messages[index - 1]) || null);
  const starts = (index: number) =>
    index >= messages.length ||
    index === 0 ||
    messages[index].from !== messages[index - 1].from ||
    Boolean(heads[index]);
  return (
    <div {...props} {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm")}>
      <ol aria-label={label}>
        {messages.map((message, index) => {
          const { id, from, text, time, dateTime, state } = message;
          const [first, last] = [starts(index), starts(index + 1)];
          const mine = from === me;
          return (
            <li key={id} className={cn(index > 0 && (first ? "mt-4" : "mt-1"))}>
              {heads[index]}
              <ChatBubble
                {...looks}
                {...{ variant, size, state }}
                side={mine ? "sent" : "received"}
                name={first ? from : undefined}
                time={last ? time : undefined}
                dateTime={dateTime}
                joined={!last}
                // The one with the picture is the last of a group. The others keep its room.
                avatar={
                  mine || !avatar ? undefined : last ? (
                    avatar(from)
                  ) : (
                    <span aria-hidden className="invisible block h-0 overflow-hidden">
                      {avatar(from)}
                    </span>
                  )
                }
              >
                {!first && <span className="sr-only">{from}: </span>}
                {text}
              </ChatBubble>
            </li>
          );
        })}
      </ol>
      {after}
    </div>
  );
}
