"use client";

import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { Timestamp } from "../timestamp";
import { ApprovalBase } from "./approval-base";
import { fact, lineInside } from "./button-parts";
import { SettingCard, useAsk, type SettingCardProps } from "./setting-parts";

export type ApprovalRequest = {
  id: string;
  /** What is asked. */
  title: string;
  /** Who asks, such as the name of an agent. */
  from?: string;
  /** When it was asked. */
  date?: Date | string | number;
  /** More about it. */
  detail?: ReactNode;
  /** Exactly what would run. */
  command?: string;
};
export type ApprovalAnswer = "allow" | "deny";
export type RequestsBaseProps<Request extends ApprovalRequest = ApprovalRequest> = SettingCardProps & {
  /** What waits for an answer, with the oldest first. Take one out once it is answered. */
  requests?: readonly Request[];
  /** The one that is open, when you keep it yourself. */
  value?: string;
  /** The one that is open at the start. Left out, it is the first. */
  defaultValue?: string;
  /** Runs when another one is opened. */
  onValueChange?: (id: string) => void;
  /** Runs with the answer. With a promise it waits, and says when that failed. */
  onAnswer?: (ids: readonly string[], answer: ApprovalAnswer) => void | Promise<unknown>;
  /** What it says when nothing waits. */
  empty?: ReactNode;
  /** What the buttons say. */
  labels?: Partial<typeof words>;
};

const words = { allow: "Allow", deny: "Deny", list: "Waiting" };
const NONE: readonly never[] = [];

export type RequestsParts<Request> = {
  /** Before a row. */
  mark?: (request: Request) => ReactNode;
  /** Under what is asked. */
  more?: (request: Request) => ReactNode;
  /** Under the list. */
  foot?: (answer: (ids: readonly string[], answer: ApprovalAnswer) => void, busy: boolean) => ReactNode;
};

export function RequestsBase<Request extends ApprovalRequest>({
  title = "Approvals",
  requests = NONE,
  value,
  defaultValue = "",
  onValueChange,
  onAnswer,
  empty = "Nothing waits for you",
  labels,
  parts,
  ...props
}: RequestsBaseProps<Request> & { parts?: RequestsParts<Request> }) {
  const say = { ...words, ...labels };
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [open, setOpen] = useKept(value, defaultValue, onValueChange);
  const [gone, setGone] = useState<readonly string[]>([]);
  const [said, setSaid] = useState("");
  const { busy, failed, ask } = useAsk();
  // Once answered it leaves at once, also when your app takes a moment.
  const shown = requests.filter((request) => !gone.includes(request.id));
  const at = Math.max(
    0,
    shown.findIndex((request) => request.id === open),
  );
  const now = shown[at];
  const answer = (ids: readonly string[], given: ApprovalAnswer) => {
    if (busy || !ids.length) return;
    const held = document.getElementById(id)?.contains(document.activeElement);
    void ask<unknown>(
      () => onAnswer?.(ids, given),
      () => {
        const left = shown.filter((request) => !ids.includes(request.id));
        setGone([...gone, ...ids]);
        setSaid(
          `${given === "allow" ? "Allowed" : "Denied"}. ${left.length ? `${left.length} left` : "Nothing is left"}`,
        );
        if (now && ids.includes(now.id))
          setOpen((shown.slice(at + 1).find((request) => !ids.includes(request.id)) ?? left.at(-1))?.id ?? "");
        // The buttons that were pressed are gone, so the next request takes the focus.
        if (held)
          requestAnimationFrame(() =>
            document.getElementById(id)?.querySelector<HTMLElement>("[aria-current], [data-done]")?.focus(),
          );
      },
    );
  };
  return (
    <SettingCard
      {...props}
      id={id}
      title={title}
      name="Approvals"
      said={said}
      end={shown.length > 0 && <span className={cn("text-(--btn-muted)", fact)}>{shown.length} waiting</span>}
    >
      {now ? (
        <div className="@container border-t border-(--btn-line)">
          <div className="grid @xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="flex min-w-0 flex-col border-b border-(--btn-line) @xl:border-e @xl:border-b-0">
              <ul
                role="list"
                aria-label={say.list}
                onKeyDown={(event) => (event.target as HTMLElement).matches("[data-item]") && rove(event)}
                className="m-0 max-h-56 min-h-0 flex-1 list-none overflow-y-auto p-1.5 [scrollbar-width:thin] @xl:max-h-96"
              >
                {shown.map((request, index) => (
                  <li
                    key={request.id}
                    className={cn(
                      "flex items-center rounded-[min(0.625rem,var(--btn-corner))] transition-colors duration-150",
                      index === at ? "bg-(--btn-soft)" : "hover:bg-(--btn-soft)",
                    )}
                  >
                    {parts?.mark?.(request)}
                    <button
                      type="button"
                      data-item={request.id}
                      tabIndex={index === at ? 0 : -1}
                      aria-current={index === at || undefined}
                      aria-controls={`${id}-one`}
                      onClick={() => setOpen(request.id)}
                      className={cn(
                        "grid min-w-0 flex-1 cursor-pointer gap-0.5 rounded-[inherit] px-3 py-2.5 text-start",
                        lineInside,
                      )}
                    >
                      <span className={cn("truncate", index === at && "font-medium")}>{request.title}</span>
                      <span className="flex min-w-0 gap-2 text-[0.8125rem] text-(--btn-muted)">
                        {request.from && <span className="truncate">{request.from}</span>}
                        {request.date !== undefined && (
                          <Timestamp
                            {...looks}
                            note={false}
                            value={request.date}
                            className="ms-auto shrink-0 text-(--btn-muted)"
                          />
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {parts?.foot?.(answer, busy)}
            </div>
            <div id={`${id}-one`} className="grid min-w-0 content-start gap-3 p-4">
              <ApprovalBase
                {...looks}
                key={now.id}
                title={now.title}
                command={now.command}
                value={null}
                className="border-0 bg-transparent p-1"
                body={() => (
                  <div className="grid gap-4">
                    {parts?.more?.(now)}
                    <div className="flex flex-wrap gap-2">
                      <Button {...looks} size="small" busy={busy} onClick={() => answer([now.id], "allow")}>
                        {say.allow}
                      </Button>
                      <Button
                        {...looks}
                        size="small"
                        variant="soft"
                        disabled={busy}
                        onClick={() => answer([now.id], "deny")}
                      >
                        {say.deny}
                      </Button>
                    </div>
                    {failed && (
                      <p role="alert" className="text-[0.8125rem] text-(--btn-red)">
                        That did not work. Try again.
                      </p>
                    )}
                  </div>
                )}
              >
                {(now.detail || now.from) && (
                  <>
                    {now.from && <span className="block">Asked by {now.from}</span>}
                    {now.detail}
                  </>
                )}
              </ApprovalBase>
            </div>
          </div>
        </div>
      ) : (
        <p
          data-done=""
          tabIndex={-1}
          className="border-t border-(--btn-line) px-(--in) py-12 text-center text-pretty text-(--btn-muted) outline-none"
        >
          {empty}
        </p>
      )}
    </SettingCard>
  );
}
