"use client";

import { useId, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Switch } from "../switch";
import { SettingCard, type SettingCardProps } from "./setting-parts";

export type NotificationEvent = {
  id: string;
  /** What happens. */
  label: string;
  /** A line under it. */
  hint?: string;
  /** What it is about. Those with the same word stand together. */
  group?: string;
  /** The channels that cannot be switched off for it, such as a receipt by email. */
  always?: readonly string[];
  /** The channels it does not come through. */
  never?: readonly string[];
};
export type NotificationChannel = { id: string; label: string };
/** The channels that are on, for each event. */
export type NotificationChoice = Readonly<Record<string, readonly string[]>>;

export type ChannelsBaseProps = SettingCardProps & {
  /** What people can hear of. */
  events?: readonly NotificationEvent[];
  /** How they can hear of it, such as email and push. */
  channels?: readonly NotificationChannel[];
  /** What is on, when you keep it yourself. */
  value?: NotificationChoice;
  /** What is on at the start. */
  defaultValue?: NotificationChoice;
  /** Runs with all of it after every change. */
  onValueChange?: (value: NotificationChoice) => void;
};

const NOTHING: readonly never[] = [];
const NONE: NotificationChoice = {};

export function ChannelsBase({
  title = "Notifications",
  events = NOTHING,
  channels = NOTHING,
  value,
  defaultValue = NONE,
  onValueChange,
  end,
  headEnd,
  rowEnd,
  said,
  ...props
}: ChannelsBaseProps & {
  end?: (value: NotificationChoice, change: (next: NotificationChoice) => void) => ReactNode;
  /** Takes the place of the name of a channel. */
  headEnd?: (
    channel: NotificationChannel,
    value: NotificationChoice,
    change: (next: NotificationChoice) => void,
  ) => ReactNode;
  /** Stands beside the name of an event. */
  rowEnd?: (
    event: NotificationEvent,
    value: NotificationChoice,
    change: (next: NotificationChoice) => void,
  ) => ReactNode;
  said?: string;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [now, setNow] = useKept(value, defaultValue, onValueChange);
  const groups = [...new Set(events.map(({ group }) => group ?? ""))];
  return (
    <SettingCard {...props} title={title} name="Notifications" said={said} end={end?.(now, setNow)}>
      <div className="[contain:inline-size] overflow-x-auto border-t border-(--btn-line) [scrollbar-width:thin]">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-[0.8125rem] text-(--btn-muted)">
              <th scope="col" className="h-10 ps-(--in) pe-3 text-start font-normal">
                <span className="sr-only">What happens</span>
              </th>
              {channels.map((channel) => (
                <th
                  key={channel.id}
                  scope="col"
                  className="w-px px-3 text-center font-normal whitespace-nowrap last:pe-(--in)"
                >
                  {headEnd?.(channel, now, setNow) ?? channel.label}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group}>
              {group && (
                <tr>
                  <th
                    scope="rowgroup"
                    colSpan={channels.length + 1}
                    className="px-(--in) pt-4 pb-1.5 text-start text-[0.8125rem] font-medium"
                  >
                    {group}
                  </th>
                </tr>
              )}
              {events
                .filter((event) => (event.group ?? "") === group)
                .map((event) => (
                  <tr key={event.id} className="border-t border-(--btn-line)">
                    <th scope="row" className="min-w-36 py-3 ps-(--in) pe-3 text-start align-middle font-normal">
                      <span className="flex items-center gap-2">
                        <span className="grid min-w-0 flex-1 gap-0.5">
                          <span id={`${id}-${event.id}`}>{event.label}</span>
                          {event.hint && (
                            <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{event.hint}</span>
                          )}
                        </span>
                        {rowEnd?.(event, now, setNow)}
                      </span>
                    </th>
                    {channels.map((channel) => {
                      const fixed = event.always?.includes(channel.id);
                      const on = fixed || Boolean(now[event.id]?.includes(channel.id));
                      return (
                        <td key={channel.id} className={cn("px-3 text-center align-middle last:pe-(--in)")}>
                          {event.never?.includes(channel.id) ? (
                            <span className="text-(--btn-muted)">
                              <span aria-hidden>–</span>
                              <span className="sr-only">Not by {channel.label.toLowerCase()}</span>
                            </span>
                          ) : (
                            <span className="inline-flex" title={fixed ? "Always on" : undefined}>
                              <Switch
                                {...looks}
                                size="small"
                                aria-label={`${event.label}: ${channel.label}${fixed ? ", always on" : ""}`}
                                checked={on}
                                disabled={fixed}
                                onCheckedChange={(next) =>
                                  setNow({
                                    ...now,
                                    [event.id]: channels
                                      .map((one) => one.id)
                                      .filter((one) => (one === channel.id ? next : now[event.id]?.includes(one))),
                                  })
                                }
                              />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </div>
    </SettingCard>
  );
}
/** The channels of an event that people can change. */
export const openTo = (event: NotificationEvent, channels: readonly NotificationChannel[]) =>
  channels.map(({ id }) => id).filter((id) => !event.always?.includes(id) && !event.never?.includes(id));
