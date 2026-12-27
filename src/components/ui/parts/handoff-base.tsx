"use client";

import { useState, type ReactNode } from "react";
import { Avatar } from "../avatar";
import { Badge } from "../badge";
import { Button } from "../button";
import { Timestamp } from "../timestamp";
import { SettingCard, useAsk, type SettingCardProps } from "./setting-parts";
import { ArrowRightIcon } from "./signs";

export type HandoffPerson = {
  name: string;
  avatar?: string;
  /** What they do, or what it is, such as "Agent". */ role?: string;
};
export type HandoffBaseProps = SettingCardProps & {
  /** Who gives it away. */
  from?: HandoffPerson;
  /** Who should take it. */
  to?: HandoffPerson;
  /** What happened so far, and what is left. */
  summary?: ReactNode;
  /** What is good to know, each with its name, such as the order it is about. */
  facts?: readonly { label: string; value: ReactNode }[];
  /** When it was given away. */
  date?: Date | string | number;
  /** Where it stands, when you keep that yourself. */
  state?: "open" | "accepted" | "declined";
  /** Runs when it is taken. With a promise it waits. */
  onAccept?: (note?: string) => void | Promise<unknown>;
  /** Runs when it is not. */
  onDecline?: (note?: string) => void | Promise<unknown>;
};

export function HandoffBase({
  title = "Handoff",
  from,
  to,
  summary,
  facts = [],
  date,
  state,
  onAccept,
  onDecline,
  answer,
  ...props
}: HandoffBaseProps & {
  /** Stands in the place of the two buttons. */
  answer?: (does: {
    busy: "accepted" | "declined" | null;
    failed: boolean;
    give: (to: "accepted" | "declined", note?: string) => void;
  }) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [own, setOwn] = useState<"open" | "accepted" | "declined">("open");
  const [going, setGoing] = useState<"accepted" | "declined" | null>(null);
  const { busy, failed, ask } = useAsk();
  const stands = state ?? own;
  const give = (next: "accepted" | "declined", note?: string) => {
    if (busy) return;
    setGoing(next);
    void ask<unknown>(
      () => (next === "accepted" ? onAccept : onDecline)?.(note || undefined),
      () => setOwn(next),
    );
  };
  const person = (who: HandoffPerson | undefined, word: string) =>
    who && (
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar {...looks} aria-hidden name={who.name} src={who.avatar} size={32} />
        <span className="grid min-w-0">
          <span className="truncate font-medium">
            <span className="sr-only">{word} </span>
            {who.name}
          </span>
          {who.role && <span className="truncate text-[0.8125rem] text-(--btn-muted)">{who.role}</span>}
        </span>
      </div>
    );
  return (
    <SettingCard
      {...props}
      title={title}
      name="Handoff"
      said={stands === "accepted" ? "Accepted" : stands === "declined" ? "Declined" : ""}
      end={
        <>
          {date !== undefined && <Timestamp {...looks} value={date} className="text-[0.8125rem] text-(--btn-muted)" />}
          {stands !== "open" && (
            <Badge {...looks} tone={stands === "accepted" ? "success" : "neutral"}>
              {stands === "accepted" ? "Accepted" : "Declined"}
            </Badge>
          )}
        </>
      }
      foot={
        stands === "open" &&
        (answer ? (
          answer({ busy: busy ? going : null, failed, give })
        ) : (
          <>
            <p role="status" className="min-w-0 flex-1 text-[0.8125rem] text-(--btn-red)">
              {failed ? "That did not work. Try again." : ""}
            </p>
            <Button
              {...looks}
              size="small"
              variant="quiet"
              busy={busy && going === "declined"}
              disabled={busy}
              onClick={() => give("declined")}
            >
              Decline
            </Button>
            <Button
              {...looks}
              size="small"
              busy={busy && going === "accepted"}
              disabled={busy}
              onClick={() => give("accepted")}
            >
              Accept
            </Button>
          </>
        ))
      }
    >
      {(from || to) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-(--btn-line) px-(--in) py-3.5">
          {person(from, "From")}
          <div className="flex min-w-0 items-center gap-4">
            {from && to && (
              <ArrowRightIcon aria-hidden size={16} className="shrink-0 text-(--btn-muted) rtl:rotate-180" />
            )}
            {person(to, "For")}
          </div>
        </div>
      )}
      {summary && (
        <div className="border-t border-(--btn-line) px-(--in) py-4 leading-relaxed text-pretty">{summary}</div>
      )}
      {facts.length > 0 && (
        <dl className="m-0 border-t border-(--btn-line) px-(--in) py-1.5">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-6 py-1.5">
              <dt className="text-(--btn-muted)">{label}</dt>
              <dd className="m-0 min-w-0 text-end break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </SettingCard>
  );
}
