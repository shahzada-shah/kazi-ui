"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { FileInput } from "../file-input";
import { Input } from "../input";
import { Timestamp } from "../timestamp";
import { useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { FileTextIcon, GlobeIcon, TextIcon, TrashIcon } from "./signs";
import { StateMark } from "./state-mark";

export type KnowledgeSource = {
  id: string;
  name: string;
  /** What it is. */
  kind?: "file" | "site" | "note";
  /** How far it is. Left out, it is ready. */
  state?: "waiting" | "reading" | "ready" | "failed";
  /** A few words more, such as "24 pages", or why it failed. */
  detail?: string;
  /** When it was read the last time. */
  date?: Date | string | number;
};
export type SourcesBaseProps = SettingCardProps & {
  /** What the answers come from. */
  sources?: readonly KnowledgeSource[];
  /** Runs with a file, or with the address of a page. With a promise it waits. Without it, nothing can be added. */
  onAdd?: (source: File | string) => void | Promise<unknown>;
  /** Runs when one is taken away. */
  onRemove?: (id: string) => void | Promise<unknown>;
  /** Which files people can pick, such as `.pdf,.md`. */
  accept?: string;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
const signs = { file: FileTextIcon, site: GlobeIcon, note: TextIcon };
const states = { waiting: "Waiting", reading: "Being read", ready: "Ready", failed: "Could not be read" };
const marks = { waiting: "waiting", reading: "current", ready: "done", failed: "failed" } as const;
/** Makes a whole address of what people type. */
const addressOf = (typed: string) => {
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
};

export function SourcesBase({
  title = "Sources",
  sources = NOTHING,
  onAdd,
  onRemove,
  accept,
  empty = "No sources yet",
  under,
  ...props
}: SourcesBaseProps & { /** Stands under them all. */ under?: ReactNode }) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [adding, setAdding] = useState(false);
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState("");
  const [round, setRound] = useState(0);
  const [said, setSaid] = useState("");
  const { busy, failed, ask } = useAsk();
  const opener = useRef<HTMLButtonElement>(null);
  const close = () => {
    setAdding(false);
    opener.current?.focus();
  };
  const add = (source: File | string) =>
    void ask<unknown>(
      () => onAdd?.(source),
      () => {
        setTyped("");
        setRound((now) => now + 1);
        setSaid(`Added ${typeof source === "string" ? source : source.name}`);
      },
    );
  const send = (event: FormEvent) => {
    event.preventDefault();
    const address = addressOf(typed.trim());
    setWrong(address ? "" : "That is not the address of a page.");
    if (address && !busy) add(address);
  };
  return (
    <SettingCard
      {...props}
      title={title}
      name="Sources"
      said={said}
      foot={under}
      end={
        onAdd && (
          <Button
            {...looks}
            ref={opener}
            size="small"
            variant={adding ? "soft" : "solid"}
            aria-expanded={adding}
            aria-controls={`${id}-add`}
            onClick={() => (adding ? close() : setAdding(true))}
          >
            {adding ? "Done" : "Add"}
          </Button>
        )
      }
    >
      <Reveal id={`${id}-add`} open={adding} still={still}>
        <div
          onKeyDown={(event) => event.key === "Escape" && close()}
          className={cn(settingRow, "grid gap-4 bg-(--btn-well) py-4 sm:grid-cols-2")}
        >
          <FileInput
            {...looks}
            key={round}
            size="small"
            label="A file"
            accept={accept}
            disabled={busy}
            onValueChange={(file) => file && add(file)}
          />
          <form noValidate onSubmit={send}>
            <Input
              {...looks}
              size="small"
              label="A page"
              type="url"
              placeholder="example.com/timetable"
              disabled={busy}
              value={typed}
              onValueChange={(next) => {
                setTyped(next);
                setWrong("");
              }}
              error={wrong || undefined}
              end={
                <Button
                  {...looks}
                  type="submit"
                  size="small"
                  variant="quiet"
                  className="[--btn:1.5rem]"
                  disabled={!typed.trim() || busy}
                >
                  Add
                </Button>
              }
            />
          </form>
          {(busy || failed) && (
            <p
              role="status"
              className={cn("text-[0.8125rem] sm:col-span-2", failed ? "text-(--btn-red)" : "text-(--btn-muted)")}
            >
              {failed ? "That did not work. Try again." : "Adding it"}
            </p>
          )}
        </div>
      </Reveal>
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {sources.map((source) => {
          const { kind = "file", state = "ready" } = source;
          const Sign = signs[kind];
          return (
            <li key={source.id} className={cn(settingRow, "flex items-center gap-3 py-2.5")}>
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-[min(0.5rem,var(--btn-corner))] bg-(--btn-soft) text-(--btn-muted)"
              >
                <Sign size={16} />
              </span>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate font-medium" title={source.name}>
                  {source.name}
                </span>
                <span className="flex flex-wrap items-center gap-x-2.5 text-[0.8125rem] text-(--btn-muted)">
                  <span className={cn("inline-flex items-center gap-1.5", state === "failed" && "text-(--btn-red)")}>
                    <StateMark state={marks[state]} className="scale-90" />
                    {states[state]}
                  </span>
                  {source.detail && <span>{source.detail}</span>}
                  {source.date !== undefined && (
                    <Timestamp {...looks} value={source.date} detail="date" className="text-(--btn-muted)" />
                  )}
                </span>
              </div>
              {onRemove && (
                <ConfirmPopover
                  {...looks}
                  danger
                  title={`Remove ${source.name}?`}
                  description="Answers no longer use what is in it."
                  confirmLabel="Remove"
                  onConfirm={async () => {
                    await onRemove(source.id);
                    setSaid(`Removed ${source.name}`);
                  }}
                >
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    className="-me-2"
                    aria-label={`Remove ${source.name}`}
                    icon={<TrashIcon />}
                  />
                </ConfirmPopover>
              )}
            </li>
          );
        })}
      </ul>
      {sources.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
