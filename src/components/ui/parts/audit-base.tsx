"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Timestamp } from "../timestamp";
import { fact } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";

export type AuditEvent = {
  id: string;
  /** Who did it. */
  actor: string;
  /** A picture of them. */
  picture?: string;
  /** What they did, such as `member.removed`. */
  action: string;
  /** What they did it to. */
  target?: string;
  /** When. */
  date: Date | string | number;
};
export type AuditBaseProps<Event extends AuditEvent = AuditEvent> = SettingCardProps & {
  /** What happened, from the last to the first. */
  events?: readonly Event[];
  /** Leaves out the two menus. */
  hideFilters?: boolean;
  /** Gets more, such as the ones before. Without it, there is no button for that. */
  onMore?: () => void;
  /** What it says when nothing happened. */
  empty?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  everyone: "Everyone",
  everything: "Every action",
  actor: "Who",
  action: "What",
  more: "Show more",
  none: "Nothing fits both of these",
};
const NOTHING: readonly never[] = [];
const different = (values: readonly string[]) => [...new Set(values)].sort((one, other) => one.localeCompare(other));

export function AuditBase<Event extends AuditEvent>({
  title = "Audit log",
  events = NOTHING,
  hideFilters = false,
  onMore,
  empty = "Nothing has happened yet",
  labels,
  end,
  side,
  under,
  ...props
}: AuditBaseProps<Event> & {
  /** Beside the menus. It gets the rows that show. */
  end?: (shown: readonly Event[]) => ReactNode;
  /** At the end of a row. */
  side?: (event: Event) => ReactNode;
  /** Under a row. */
  under?: (event: Event) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [actor, setActor] = useState("");
  const [action, setAction] = useState("");
  const shown = events.filter((event) => (!actor || event.actor === actor) && (!action || event.action === action));
  const choices = (all: string, values: readonly string[]) => [
    { value: "", label: all },
    ...different(values).map((value) => ({ value, label: value })),
  ];
  const tools = end?.(shown);
  return (
    <SettingCard
      {...props}
      title={title}
      name="Audit log"
      said={actor || action ? `${shown.length} of ${events.length}` : ""}
      end={
        (tools || (!hideFilters && events.length > 0)) && (
          <>
            {!hideFilters && (
              <ChoiceMenu
                looks={looks}
                label={say.actor}
                value={actor}
                onChoose={setActor}
                choices={choices(
                  say.everyone,
                  events.map((event) => event.actor),
                )}
              />
            )}
            {!hideFilters && (
              <ChoiceMenu
                looks={looks}
                label={say.action}
                value={action}
                onChoose={setAction}
                choices={choices(
                  say.everything,
                  events.map((event) => event.action),
                )}
              />
            )}
            {tools}
          </>
        )
      }
      foot={
        onMore &&
        events.length > 0 && (
          <Button {...looks} size="small" variant="quiet" className="-ms-3" onClick={onMore}>
            {say.more}
          </Button>
        )
      }
    >
      <ol ref={onScreen} className="kazi-list @container m-0 list-none p-0">
        {shown.map((event) => (
          <li key={event.id} className={cn(settingRow, "py-2.5")}>
            <div className="flex min-w-0 items-center gap-3">
              <Avatar {...looks} aria-hidden name={event.actor} src={event.picture} size={24} className="shrink-0" />
              <div className="grid min-w-0 flex-1 gap-x-4 gap-y-0.5 @xl:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,4fr)_auto] @xl:items-center">
                <span className="truncate font-medium">{event.actor}</span>
                <span className="flex min-w-0 flex-wrap gap-x-2 @xl:contents">
                  <span className={cn("truncate text-[0.8125rem]", fact)}>{event.action}</span>
                  <span className="truncate text-[0.8125rem] text-(--btn-muted)" title={event.target}>
                    {event.target}
                  </span>
                </span>
                <Timestamp
                  {...looks}
                  value={event.date}
                  className="w-fit text-[0.8125rem] text-(--btn-muted) @xl:w-auto @xl:min-w-[22ch] @xl:text-end"
                />
              </div>
              {side?.(event)}
            </div>
            {under?.(event)}
          </li>
        ))}
      </ol>
      {shown.length === 0 && <Nothing>{events.length ? say.none : empty}</Nothing>}
    </SettingCard>
  );
}
