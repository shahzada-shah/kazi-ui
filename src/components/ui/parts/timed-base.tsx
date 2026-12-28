"use client";

import { onScreen } from "@/lib/on-screen";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Badge } from "../badge";
import { Button } from "../button";
import { Timepicker } from "../timepicker";
import { Timestamp } from "../timestamp";
import { useStill } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { MenuButton } from "./menu-button";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { EditIcon, MoreIcon, PauseIcon, PlayIcon, TrashIcon } from "./signs";

/** When something runs. */
export type RunSchedule = {
  every: "hour" | "day" | "weekday" | "week" | "month";
  /** The time, such as `09:00`. Every hour, only the minutes count. */
  at?: string;
  /** The day of the week, from 0 for Sunday, or the day of the month. */
  on?: number;
};
export type ScheduledRun = {
  id: string;
  name: string;
  schedule: RunSchedule;
  /** When it runs next. */
  next?: Date | string | number;
  paused?: boolean;
};
export type TimedBaseProps<Run extends ScheduledRun = ScheduledRun> = SettingCardProps & {
  /** What runs by itself. */
  runs?: readonly Run[];
  /** Runs with another time. With a promise it waits. Without it, times cannot change. */
  onScheduleChange?: (id: string, schedule: RunSchedule) => void | Promise<unknown>;
  /** Starts one right away. */
  onRunNow?: (id: string) => void | Promise<unknown>;
  /** Stops one for a while, or lets it go on. */
  onPausedChange?: (id: string, paused: boolean) => void | Promise<unknown>;
  /** Takes one away. */
  onDelete?: (id: string) => void | Promise<unknown>;
  /** Something to do, such as a Button that adds one. */
  action?: ReactNode;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const everies = [
  ["hour", "Every hour"],
  ["day", "Every day"],
  ["weekday", "Monday to Friday"],
  ["week", "Every week"],
  ["month", "Every month"],
] as const;
const clock = (at = "09:00") => {
  const [hour, minute] = at.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};
const nth = (day: number) =>
  `${day}${day % 100 > 10 && day % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th")}`;
/** Says a schedule the way people do. */
export function inWords({ every, at, on }: RunSchedule) {
  if (every === "hour") {
    const minute = Number((at ?? "00:00").split(":")[1]);
    return minute ? `Every hour, ${minute} ${minute === 1 ? "minute" : "minutes"} past` : "Every hour";
  }
  const start =
    every === "day"
      ? "Every day"
      : every === "weekday"
        ? "Monday to Friday"
        : every === "week"
          ? `Every ${days[on ?? 1]}`
          : `On the ${nth(on ?? 1)} of every month`;
  return `${start} at ${clock(at)}`;
}

function Edit({
  run,
  looks,
  onKeep,
  close,
}: {
  run: ScheduledRun;
  looks: Look;
  onKeep: NonNullable<TimedBaseProps["onScheduleChange"]>;
  close: () => void;
}) {
  const [plan, setPlan] = useState(run.schedule);
  const { busy, failed, ask } = useAsk();
  const { every, on } = plan;
  const keep = (event: FormEvent) => {
    event.preventDefault();
    if (!busy) void ask<unknown>(() => onKeep(run.id, plan), close);
  };
  return (
    <form
      onSubmit={keep}
      onKeyDown={(event) => event.key === "Escape" && !event.defaultPrevented && close()}
      className="grid gap-3 rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) p-3.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ChoiceMenu
          looks={looks}
          variant="outline"
          label="How often"
          value={every}
          choices={everies.map(([value, label]) => ({ value, label }))}
          onChoose={(next) => setPlan({ every: next as RunSchedule["every"], at: plan.at, on: undefined })}
        />
        {every === "week" && (
          <ChoiceMenu
            looks={looks}
            variant="outline"
            label="On which day"
            value={String(on ?? 1)}
            choices={days.map((label, day) => ({ value: String(day), label }))}
            onChoose={(day) => setPlan({ ...plan, on: Number(day) })}
          />
        )}
        {every === "month" && (
          <ChoiceMenu
            looks={looks}
            variant="outline"
            label="On which day"
            value={String(on ?? 1)}
            choices={Array.from({ length: 28 }, (_, at) => ({ value: String(at + 1), label: `The ${nth(at + 1)}` }))}
            onChoose={(day) => setPlan({ ...plan, on: Number(day) })}
          />
        )}
        {every !== "hour" && (
          <Timepicker
            {...looks}
            size="small"
            className="w-32"
            aria-label="At what time"
            value={plan.at ?? "09:00"}
            onValueChange={(at) => at && setPlan({ ...plan, at })}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          aria-live="polite"
          className={cn("min-w-0 text-[0.8125rem]", failed ? "text-(--btn-red)" : "text-(--btn-muted)")}
        >
          {failed ? "That did not work. Try again." : inWords(plan)}
        </p>
        <span className="flex gap-1.5">
          <Button {...looks} size="small" variant="quiet" onClick={close}>
            Cancel
          </Button>
          <Button {...looks} size="small" type="submit" busy={busy}>
            Save
          </Button>
        </span>
      </div>
    </form>
  );
}

/** The question before one is gone. */
function Leave({
  run,
  looks,
  onDelete,
  close,
}: {
  run: ScheduledRun;
  looks: Look;
  onDelete: NonNullable<TimedBaseProps["onDelete"]>;
  close: () => void;
}) {
  const { busy, failed, ask } = useAsk();
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  return (
    <div
      role="group"
      aria-label={`Delete ${run.name}?`}
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="flex flex-wrap items-center justify-between gap-2 rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) py-2.5 ps-3.5 pe-2.5"
    >
      <p aria-live="polite" className={cn("min-w-0 text-[0.8125rem]", failed && "text-(--btn-red)")}>
        {failed ? "That did not work. Try again." : "Delete it? It will not run again."}
      </p>
      <span className="flex gap-1.5">
        <Button {...looks} ref={first} size="small" variant="quiet" onClick={close}>
          Cancel
        </Button>
        <Button
          {...looks}
          size="small"
          danger
          busy={busy}
          onClick={() => void ask<unknown>(() => onDelete(run.id), close)}
        >
          Delete
        </Button>
      </span>
    </div>
  );
}

export function TimedBase<Run extends ScheduledRun = ScheduledRun>({
  title = "Scheduled runs",
  runs = NOTHING,
  onScheduleChange,
  onRunNow,
  onPausedChange,
  onDelete,
  action,
  empty = "Nothing runs by itself yet",
  under,
  ...props
}: TimedBaseProps<Run> & { /** Stands under a run. */ under?: (run: Run) => ReactNode }) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [note, setNote] = useState<{ id: string; text: string; bad?: boolean } | null>(null);
  const { ask } = useAsk();
  const act = (run: Run, words: string, does: () => unknown) =>
    void ask(async () => {
      try {
        await does();
        setNote({ id: run.id, text: words });
      } catch {
        setNote({ id: run.id, text: "That did not work. Try again.", bad: true });
      }
    });
  return (
    <SettingCard {...props} title={title} name="Scheduled runs" said={note?.text} end={action}>
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {runs.map((run) => {
          const { paused, name, next } = run;
          const items = [
            ...(onRunNow
              ? [
                  {
                    label: "Run now",
                    icon: <PlayIcon />,
                    onSelect: () => act(run, `Started ${name}`, () => onRunNow(run.id)),
                  },
                ]
              : []),
            ...(onScheduleChange
              ? [
                  {
                    label: "Change the time",
                    icon: <EditIcon />,
                    onSelect: () => {
                      setDeleting(null);
                      setEditing(run.id);
                    },
                  },
                ]
              : []),
            ...(onPausedChange
              ? [
                  {
                    label: paused ? "Go on" : "Pause",
                    icon: paused ? <PlayIcon /> : <PauseIcon />,
                    onSelect: () =>
                      act(run, paused ? `${name} goes on` : `Paused ${name}`, () => onPausedChange(run.id, !paused)),
                  },
                ]
              : []),
            ...(onDelete
              ? [
                  "line" as const,
                  {
                    label: "Delete",
                    icon: <TrashIcon />,
                    danger: true,
                    onSelect: () => {
                      setEditing(null);
                      setDeleting(run.id);
                    },
                  },
                ]
              : []),
          ];
          return (
            <li key={run.id} className={settingRow}>
              <div className="flex items-start gap-3">
                <div className="grid min-w-0 flex-1 gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    <span
                      className={cn(
                        "min-w-0 text-pretty transition-colors duration-150",
                        paused && "text-(--btn-muted)",
                      )}
                    >
                      {name}
                    </span>
                    {paused && (
                      <Badge {...looks} size="small">
                        Paused
                      </Badge>
                    )}
                  </span>
                  <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[0.8125rem] text-(--btn-muted)">
                    <span>{inWords(run.schedule)}</span>
                    {!paused && next !== undefined && (
                      <span>
                        Next <Timestamp {...looks} value={next} />
                      </span>
                    )}
                  </span>
                  {note?.id === run.id && (
                    <span className={cn("text-[0.8125rem]", note.bad ? "text-(--btn-red)" : "text-(--btn-muted)")}>
                      {note.text}
                    </span>
                  )}
                </div>
                {items.length > 0 && (
                  <span className="-me-2 grid">
                    <MenuButton
                      looks={looks}
                      label={`What to do with ${name}`}
                      icon={<MoreIcon size={16} />}
                      items={items}
                    />
                  </span>
                )}
              </div>
              {onDelete && (
                <Reveal id={`${id}-${run.id}-delete`} open={deleting === run.id} still={still}>
                  {deleting === run.id && (
                    <div className="pt-3">
                      <Leave run={run} looks={looks} onDelete={onDelete} close={() => setDeleting(null)} />
                    </div>
                  )}
                </Reveal>
              )}
              {onScheduleChange && (
                <Reveal id={`${id}-${run.id}`} open={editing === run.id} still={still}>
                  {editing === run.id && (
                    <div className="pt-3">
                      <Edit run={run} looks={looks} onKeep={onScheduleChange} close={() => setEditing(null)} />
                    </div>
                  )}
                </Reveal>
              )}
              {under?.(run)}
            </li>
          );
        })}
      </ul>
      {runs.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
