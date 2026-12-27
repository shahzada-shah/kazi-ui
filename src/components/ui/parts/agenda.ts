import { addDays } from "../calendar-dates";
import { toMinutes, toTime } from "./day-time";

/** Something that happens. Times are where it happens, as `"2026-06-24T09:20"`. */
export type SchedulerEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  /** Where, or with whom. */
  detail?: string;
  /** A firm one, a quiet one, or one that is not certain yet. */
  look?: "solid" | "soft" | "outline";
};

/** A part of one day an event takes, and its place beside others at the same time. */
export type Span<Event extends SchedulerEvent = SchedulerEvent> = {
  event: Event;
  from: number;
  to: number;
  lane: number;
  lanes: number;
};

const DAY = 1440;
export const dayOfEvent = (stamp: string) => stamp.slice(0, 10);
const minuteOf = (stamp: string) => toMinutes(stamp.slice(11, 16) || "00:00");

/** What happens on a day, first to last. Events at the same time get a lane each. */
export function spansOn<Event extends SchedulerEvent>(events: readonly Event[], day: string): Span<Event>[] {
  const spans = events
    .filter((event) => dayOfEvent(event.start) <= day && event.end > `${day}T00:00` && event.start < event.end)
    .map((event) => ({
      event,
      from: dayOfEvent(event.start) < day ? 0 : minuteOf(event.start),
      to: dayOfEvent(event.end) > day ? DAY : minuteOf(event.end),
      lane: 0,
      lanes: 1,
    }))
    .sort((a, b) => a.from - b.from || b.to - a.to);
  let group: Span<Event>[] = [];
  let until = -1;
  const close = () => {
    const lanes = Math.max(0, ...group.map((span) => span.lane)) + 1;
    for (const span of group) span.lanes = lanes;
  };
  for (const span of spans) {
    if (span.from >= until) {
      close();
      group = [];
      until = -1;
    }
    const taken = new Set(group.filter((other) => other.to > span.from).map((other) => other.lane));
    while (taken.has(span.lane)) span.lane++;
    group.push(span);
    until = Math.max(until, span.to);
  }
  close();
  return spans;
}

/** Moves a time by days and minutes. */
export function shiftStamp(stamp: string, days: number, minutes: number) {
  const all = minuteOf(stamp) + minutes;
  return `${addDays(dayOfEvent(stamp), days + Math.floor(all / DAY))}T${toTime(all)}`;
}
export const lengthOf = ({ start, end }: SchedulerEvent) =>
  (Date.parse(`${end}:00Z`) - Date.parse(`${start}:00Z`)) / 60_000;
