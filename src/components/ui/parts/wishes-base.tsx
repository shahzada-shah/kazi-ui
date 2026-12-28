"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { Input } from "../input";
import { Textarea } from "../textarea";
import { fact, line, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { ChevronUpIcon } from "./signs";
import { ToggleGroupBase } from "./toggle-group-base";

export type FeedbackRequest = {
  id: string;
  title: string;
  /** More about it. */
  text?: string;
  /** How many want it, without the one who reads this. */
  votes?: number;
  /** How it stands, in a word or two, such as "Planned". */
  status?: string;
  /** When it was asked for. The newest come first by this. */
  date?: Date | string | number;
};
export type WishesBaseProps<Item extends FeedbackRequest = FeedbackRequest> = SettingCardProps & {
  /** What people asked for. */
  requests?: readonly Item[];
  /** The ids someone voted for, when you keep them yourself. */
  voted?: readonly string[];
  /** The ids someone voted for, at the start. */
  defaultVoted?: readonly string[];
  /** Runs with the ids after every vote. */
  onVotedChange?: (ids: readonly string[]) => void;
  /** Runs with something new. With a promise it waits, and keeps the words when that fails. Without it, nobody can ask. */
  onSubmit?: (request: { title: string; text: string }) => void | Promise<unknown>;
  /** What comes first at the start. */
  defaultSort?: "top" | "new";
  /** What it says when there is nothing. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];

export function WishesBase<Item extends FeedbackRequest = FeedbackRequest>({
  title = "Requests",
  requests = NOTHING,
  voted,
  defaultVoted = NOTHING,
  onVotedChange,
  onSubmit,
  defaultSort = "top",
  empty = "Nobody asked for anything yet",
  near,
  under,
  ...props
}: Omit<WishesBaseProps<Item>, "onSubmit"> &
  Pick<WishesBaseProps, "onSubmit"> & {
    /** Stands under the title in the form. It gets what is typed. */
    near?: (typed: string, vote: { on: (id: string) => boolean; flip: (id: string) => void }) => ReactNode;
    /** Stands under a request. */
    under?: (request: Item) => ReactNode;
  }) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [mine, setMine] = useKept(voted, defaultVoted, onVotedChange);
  const [sort, setSort] = useState(defaultSort);
  const [writing, setWriting] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [said, setSaid] = useState("");
  const { busy, failed, ask } = useAsk();
  const opener = useRef<HTMLButtonElement>(null);
  const flip = (one: string) => setMine(mine.includes(one) ? mine.filter((each) => each !== one) : [...mine, one]);
  // The order follows the votes of others, so nothing jumps away under someone's own vote.
  const time = ({ date }: Item) => (date === undefined ? 0 : new Date(date).getTime());
  const shown = [...requests].sort((a, b) => (sort === "top" ? (b.votes ?? 0) - (a.votes ?? 0) : time(b) - time(a)));
  const close = () => {
    setWriting(false);
    opener.current?.focus();
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || busy) return;
    void ask<unknown>(
      () => onSubmit?.({ title: name.trim(), text: text.trim() }),
      () => {
        setName("");
        setText("");
        setSaid("Sent. Thank you.");
        close();
      },
    );
  };
  return (
    <SettingCard
      {...props}
      title={title}
      name="Requests"
      said={said}
      end={
        onSubmit && (
          <Button
            {...looks}
            ref={opener}
            size="small"
            variant={writing ? "soft" : "solid"}
            aria-expanded={writing}
            aria-controls={`${id}-new`}
            onClick={() => (writing ? close() : setWriting(true))}
          >
            {writing ? "Cancel" : "Ask for something"}
          </Button>
        )
      }
    >
      <Reveal id={`${id}-new`} open={writing} still={still}>
        <form
          onSubmit={send}
          onKeyDown={(event) => event.key === "Escape" && close()}
          className={cn(settingRow, "grid gap-3 bg-(--btn-well) py-4")}
        >
          <Input {...looks} label="What would help you?" autoComplete="off" value={name} onValueChange={setName} />
          {near?.(name.trim(), { on: (one) => mine.includes(one), flip })}
          <Textarea
            {...looks}
            label="More about it"
            hint="You can leave this empty."
            rows={2}
            value={text}
            onValueChange={setText}
            error={failed ? "That did not work. Your words are still here." : undefined}
          />
          <div className="flex justify-end">
            <Button {...looks} type="submit" size="small" busy={busy} disabled={!name.trim()}>
              Send
            </Button>
          </div>
        </form>
      </Reveal>
      {requests.length > 1 && (
        <div className={cn(settingRow, "py-2.5")}>
          <ToggleGroupBase
            {...looks}
            size="small"
            label="Order"
            items={[
              { value: "top", label: "Most wanted" },
              { value: "new", label: "Newest" },
            ]}
            value={sort}
            onValueChange={(next) => next && setSort(next as typeof sort)}
          />
        </div>
      )}
      <ol ref={onScreen} className="kazi-list m-0 list-none p-0">
        {shown.map((request) => {
          const on = mine.includes(request.id);
          const votes = (request.votes ?? 0) + (on ? 1 : 0);
          return (
            <li key={request.id} className={cn(settingRow, "flex items-start gap-3.5")}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`Vote for ${request.title}, ${votes} ${votes === 1 ? "vote" : "votes"}`}
                onClick={() => flip(request.id)}
                className={cn(
                  "grid w-11 shrink-0 justify-items-center gap-0.5 rounded-[min(0.625rem,var(--btn-corner))] border py-1.5 transition-colors duration-150",
                  line,
                  on
                    ? "border-transparent bg-(--btn-solid) text-(--btn-on)"
                    : "border-(--btn-line) text-(--btn-muted) hover:border-(--btn-faint) hover:text-(--btn-text)",
                )}
              >
                <ChevronUpIcon aria-hidden size={14} />
                <span className={fact}>{votes.toLocaleString("en-US")}</span>
              </button>
              <div className="grid min-w-0 flex-1 gap-1 pt-0.5">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium text-pretty">{request.title}</span>
                  {request.status && (
                    <Badge {...looks} size="small">
                      {request.status}
                    </Badge>
                  )}
                </p>
                {request.text && <p className="leading-normal text-pretty text-(--btn-muted)">{request.text}</p>}
                {under?.(request)}
              </div>
            </li>
          );
        })}
      </ol>
      {requests.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
