"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { TagInput } from "../tag-input";
import { Textarea } from "../textarea";
import { SettingCard, useAsk, type SettingCardProps } from "./setting-parts";

export type MessageDraft = { to: readonly string[]; subject: string; body: string };
export type DraftBaseProps = SettingCardProps & {
  /** What someone, or an agent, wrote. */
  draft?: Partial<MessageDraft>;
  /** Runs with the words as they are, when people say that they are right. Sending is up to you. */
  onApprove?: (draft: MessageDraft) => void | Promise<unknown>;
  /** Runs when people do not want it. */
  onDiscard?: () => void | Promise<unknown>;
  /** Runs with the words after they were changed. */
  onDraftChange?: (draft: MessageDraft) => void;
  /** Where it stands, when you keep that yourself. */
  state?: "open" | "approved" | "discarded";
  /** What the button says that takes it. */
  approveLabel?: string;
  /** Leaves out the button to change it. */
  readOnly?: boolean;
};

export const whole = (draft: Partial<MessageDraft> = {}): MessageDraft => ({
  to: draft.to ?? [],
  subject: draft.subject ?? "",
  body: draft.body ?? "",
});
const same = (a: MessageDraft, b: MessageDraft) =>
  a.subject === b.subject && a.body === b.body && a.to.join("\n") === b.to.join("\n");

export function DraftBase({
  title = "Draft",
  draft,
  onApprove,
  onDiscard,
  onDraftChange,
  state,
  approveLabel = "Approve",
  readOnly = false,
  under,
  given,
  ...props
}: DraftBaseProps & {
  /** Stands under the words. */
  under?: (now: MessageDraft, change: (next: MessageDraft) => void, editing: boolean) => ReactNode;
  /** The words, when a wrapper keeps them. */
  given?: MessageDraft;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useState(() => whole(draft));
  const [draftOf, setDraftOf] = useState(draft);
  if (draftOf !== draft && !(draftOf && draft && same(whole(draftOf), whole(draft)))) {
    setDraftOf(draft);
    setKept(whole(draft));
  }
  const now = given ?? kept;
  const [trial, setTrial] = useState<MessageDraft | null>(null);
  const [own, setOwn] = useState<"open" | "approved" | "discarded">("open");
  const { busy, failed, ask } = useAsk();
  const stands = state ?? own;
  const change = (next: MessageDraft) => {
    if (same(now, next)) return;
    setKept(next);
    onDraftChange?.(next);
  };
  const editing = trial !== null;
  const done = () => {
    if (trial) change(trial);
    setTrial(null);
  };
  const rows = [
    ["To", now.to.join(", ") || "Nobody yet"],
    ["Subject", now.subject || "No subject"],
  ];
  return (
    <SettingCard
      {...props}
      title={title}
      name="Draft"
      said={stands === "approved" ? "Approved" : stands === "discarded" ? "Discarded" : ""}
      end={
        stands === "open" ? (
          !readOnly &&
          !editing && (
            <Button {...looks} size="small" variant="quiet" className="-me-2" onClick={() => setTrial(now)}>
              Edit
            </Button>
          )
        ) : (
          <Badge {...looks} tone={stands === "approved" ? "success" : "neutral"}>
            {stands === "approved" ? "Approved" : "Discarded"}
          </Badge>
        )
      }
      foot={
        stands === "open" &&
        (editing ? (
          <>
            <Button {...looks} size="small" variant="quiet" className="ms-auto" onClick={() => setTrial(null)}>
              Cancel
            </Button>
            <Button {...looks} size="small" onClick={done}>
              Done
            </Button>
          </>
        ) : (
          <>
            <p role="status" className="min-w-0 flex-1 text-[0.8125rem] text-(--btn-red)">
              {failed ? "That did not work. Try again." : ""}
            </p>
            <ConfirmPopover
              {...looks}
              danger
              title="Discard this draft?"
              description="The words are gone then."
              confirmLabel="Discard"
              onConfirm={async () => {
                await onDiscard?.();
                setOwn("discarded");
              }}
            >
              <Button {...looks} size="small" variant="quiet" disabled={busy}>
                Discard
              </Button>
            </ConfirmPopover>
            <Button
              {...looks}
              size="small"
              busy={busy}
              disabled={now.to.length === 0 ? "It goes to nobody yet" : false}
              onClick={() =>
                void ask<unknown>(
                  () => onApprove?.(now),
                  () => setOwn("approved"),
                )
              }
            >
              {approveLabel}
            </Button>
          </>
        ))
      }
    >
      {editing ? (
        <div className="grid gap-4 border-t border-(--btn-line) px-(--in) py-4">
          <TagInput
            {...looks}
            size="small"
            label="To"
            value={[...trial.to]}
            onValueChange={(to) => setTrial({ ...trial, to })}
          />
          <Input
            {...looks}
            size="small"
            label="Subject"
            value={trial.subject}
            onValueChange={(subject) => setTrial({ ...trial, subject })}
          />
          <Textarea
            {...looks}
            size="small"
            label="Message"
            rows={6}
            maxRows={16}
            value={trial.body}
            onValueChange={(body) => setTrial({ ...trial, body })}
          />
        </div>
      ) : (
        <div className={cn("transition-opacity duration-200", stands === "discarded" && "opacity-55")}>
          <dl className="m-0 grid border-t border-(--btn-line) px-(--in)">
            {rows.map(([term, detail]) => (
              <div
                key={term}
                className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 border-t border-(--btn-line) py-2.5 first:border-0"
              >
                <dt className="text-(--btn-muted)">{term}</dt>
                <dd className="m-0 break-words">{detail}</dd>
              </div>
            ))}
          </dl>
          <div
            id={`${id}-body`}
            className="border-t border-(--btn-line) px-(--in) py-4 leading-relaxed break-words whitespace-pre-line"
          >
            {now.body || <span className="text-(--btn-muted)">Nothing is written yet</span>}
          </div>
        </div>
      )}
      {stands === "open" && under?.(now, change, editing)}
    </SettingCard>
  );
}
