"use client";

import { useRef, useState, type ReactNode } from "react";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { fact, useStill } from "./button-parts";
import { AlarmMark, type AlarmPriority } from "./limits";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";

export type Alarm = {
  id: string;
  /** What is wrong, such as `Bearing hot`. */
  name: string;
  /** Where it is, the reading, or what to do first. */
  detail?: ReactNode;
  priority: AlarmPriority;
  /** Someone has seen it. */
  acknowledged?: boolean;
  /** It is over by itself. It stays in the list until someone has seen it. */
  cleared?: boolean;
  /** When it came, in your own words, such as `14:02`. */
  since?: string;
};
export type AlarmsBaseProps = SettingCardProps & {
  /** The alarms. New ones stand first, and the most urgent of those at the top. */
  alarms?: readonly Alarm[];
  /** Runs with the ones someone has seen. */
  onAcknowledge?: (ids: readonly string[]) => void;
  /** What it says without alarms. */
  empty?: ReactNode;
  /** What the priorities are called. */
  priorities?: Partial<Record<AlarmPriority, string>>;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  acknowledge: "Acknowledge",
  all: "Acknowledge all",
  cleared: "Back to normal",
  seen: "Seen",
  fresh: "new",
};
export const priorityWords: Record<AlarmPriority, string> = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
};
const order: AlarmPriority[] = ["urgent", "high", "medium", "low"];
const NONE: readonly Alarm[] = [];

export function AlarmsBase({
  alarms = NONE,
  onAcknowledge,
  empty = "No alarms",
  priorities,
  labels,
  title = "Alarms",
  accent,
  theme,
  motion,
  corners,
  parts,
  ...props
}: AlarmsBaseProps & {
  parts?: {
    /** Between the title and the rows. */
    top?: ReactNode;
    /** At the end of a row. */
    tools?: (alarm: Alarm, looks: Pick<AlarmsBaseProps, "accent" | "theme" | "motion" | "corners">) => ReactNode;
    /** Under the rows. */
    foot?: ReactNode;
    /** Leaves some out of the rows. */
    shows?: (alarm: Alarm) => boolean;
  };
}) {
  const say = { ...words, ...labels };
  const names = { ...priorityWords, ...priorities };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const list = useRef<HTMLUListElement>(null);
  const [said, setSaid] = useState("");
  useReflow(list, !still, { ghosts: true });
  const rows = alarms
    .filter((alarm) => parts?.shows?.(alarm) ?? true)
    .sort(
      (a, b) =>
        Number(Boolean(a.acknowledged)) - Number(Boolean(b.acknowledged)) ||
        order.indexOf(a.priority) - order.indexOf(b.priority),
    );
  const fresh = rows.filter(({ acknowledged }) => !acknowledged);
  const counts = order.flatMap((priority) => {
    const count = rows.filter((alarm) => alarm.priority === priority).length;
    return count ? [{ priority, count }] : [];
  });
  return (
    <SettingCard
      {...looks}
      description={
        rows.length > 0 ? (
          <span role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {counts.map(({ priority, count }) => (
              <span key={priority} className="inline-flex items-center gap-1.5">
                <AlarmMark priority={priority} className="size-3" />
                <span className={fact}>{count}</span> {names[priority].toLowerCase()}
              </span>
            ))}
          </span>
        ) : undefined
      }
      {...props}
      title={title}
      name="Alarms"
      said={said}
      foot={parts?.foot}
      end={
        onAcknowledge &&
        fresh.length > 1 && (
          <Button
            {...looks}
            size="small"
            variant="quiet"
            onClick={() => {
              onAcknowledge(fresh.map(({ id }) => id));
              setSaid(`${fresh.length} alarms acknowledged`);
            }}
          >
            {say.all}
          </Button>
        )
      }
    >
      {parts?.top}
      {rows.length === 0 ? (
        <Nothing>{empty}</Nothing>
      ) : (
        <ul ref={list} role="list" className="relative m-0 list-none p-0">
          {rows.map((alarm) => (
            <li
              key={alarm.id}
              data-flow={alarm.id}
              className={cn(settingRow, "flex flex-wrap items-center gap-x-3 gap-y-2 bg-(--btn-panel) py-3")}
            >
              <AlarmMark priority={alarm.priority} filled={!alarm.acknowledged} className="self-start mt-[0.2rem]" />
              <div className="min-w-0 flex-1 basis-40">
                <p className={cn("text-pretty", alarm.acknowledged ? "text-(--btn-muted)" : "font-medium")}>
                  <span className="sr-only">
                    {names[alarm.priority]}
                    {!alarm.acknowledged && `, ${say.fresh}`}:{" "}
                  </span>
                  {alarm.name}
                </p>
                <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">
                  {alarm.since && <span className={cn("me-2", fact, "text-[0.95em]")}>{alarm.since}</span>}
                  {alarm.cleared ? say.cleared : alarm.detail}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {alarm.acknowledged ? (
                  <span className="px-2 text-[0.8125rem] text-(--btn-muted)">{say.seen}</span>
                ) : (
                  onAcknowledge && (
                    <Button
                      {...looks}
                      size="small"
                      variant="soft"
                      aria-label={`${say.acknowledge}: ${alarm.name}`}
                      onClick={() => {
                        onAcknowledge([alarm.id]);
                        setSaid(`${alarm.name} acknowledged`);
                      }}
                    >
                      {say.acknowledge}
                    </Button>
                  )
                )}
                {parts?.tools?.(alarm, looks)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SettingCard>
  );
}
