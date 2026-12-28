"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Avatar } from "../avatar";
import { Button } from "../button";
import {
  addDays,
  addMonths,
  countDays,
  dateOf,
  firstWeekday,
  formatDay,
  monthEnd,
  monthOf,
  monthStart,
  sayDay,
  weekdayNames,
  weeksOf,
  yearOf,
} from "../calendar-dates";
import { Popover } from "../popover";
import { fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { money } from "./money";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";

export type Subscription = {
  id: string;
  /** What it is called. */
  name: string;
  /** What it costs each time. */
  price: number;
  /** A day on which it was paid, such as `"2026-01-15"`. It counts from there. */
  since: string;
  /** How often it is paid. */
  every?: "week" | "month" | "year";
  /** Its picture. Without one it shows its letters. */
  picture?: string;
  /** A sign in place of a picture. */
  icon?: ReactNode;
  /** What kind it is, such as `Work`. */
  category?: string;
};
export type RenewalsBaseProps<Item extends Subscription = Subscription> = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What is paid again and again. */
    items?: readonly Item[];
    /** A day in the month it shows, when you keep it yourself. */
    month?: string;
    /** A day in the month it starts with. Left out, it is this month. */
    defaultMonth?: string;
    /** Runs with the first day of another month. */
    onMonthChange?: (month: string) => void;
    /** What it is, for screen readers. */
    label?: string;
    /** What stands before the sum of the month. */
    totalLabel?: string;
    /** The currency, such as `USD`. */
    currency?: string;
    /** The language of the dates and amounts. */
    locale?: string;
  };

/** Whether it is paid on this day. The 31st becomes the last day of a shorter month. */
export function isDue({ since, every = "month" }: Subscription, day: string) {
  if (day < since) return false;
  if (every === "week") return (countDays(since, day) - 1) % 7 === 0;
  if (every === "year" && monthOf(day) !== monthOf(since)) return false;
  return dateOf(day) === Math.min(dateOf(since), dateOf(monthEnd(day)));
}
export const daysOf = (month: string) =>
  Array.from({ length: dateOf(monthEnd(month)) }, (_, index) => addDays(monthStart(month), index));
export const often = { week: "Every week", month: "Every month", year: "Every year" };
export const Mark = ({ item, size, looks }: { item: Subscription; size: number; looks: Look }) => (
  <Avatar
    {...looks}
    aria-hidden
    name={item.name}
    src={item.picture}
    icon={item.icon}
    size={size}
    corners={looks.corners ?? "rounded"}
    className="shrink-0"
  />
);

const NONE: readonly never[] = [];

export function RenewalsBase({
  items = NONE,
  month: given,
  defaultMonth,
  onMonthChange,
  label = "Subscriptions",
  totalLabel = "This month",
  currency = "USD",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  aside,
  ...props
}: RenewalsBaseProps & {
  /** Stands under the title. */
  head?: ReactNode;
  /** Stands beside the month, or under it where there is less room. */
  aside?: (today: string) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const today = useToday();
  const [kept, setKept] = useState(defaultMonth);
  const [stop, setStop] = useState<string | null>(null);
  const month = monthStart(
    given ??
      kept ??
      (today ||
        items
          .map(({ since }) => since)
          .sort()
          .at(-1) ||
        "2026-01-01"),
  );
  const go = (by: number) => {
    const next = addMonths(month, by);
    setKept(next);
    onMonthChange?.(next);
  };
  const first = firstWeekday(locale);
  const weeks = weeksOf(month, first);
  const due = new Map(daysOf(month).map((day) => [day, items.filter((item) => isDue(item, day))]));
  const busy = [...due].filter(([, each]) => each.length > 0).map(([day]) => day);
  const total = [...due.values()].flat().reduce((sum, { price }) => sum + price, 0);
  const pay = (value: number, even = false) => money(value, currency, locale, even);
  const title = formatDay(month, locale, { month: "long", year: "numeric" });
  const reached = stop && busy.includes(stop) ? stop : busy.includes(today) ? today : busy[0];
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-(--btn-line) py-2.5 ps-4 pe-2.5">
        <h3 aria-live="polite" className="font-semibold tracking-[-0.01em]">
          {title}
        </h3>
        <p className="order-last w-full text-(--btn-muted) @sm:order-none @sm:ms-auto @sm:w-auto">
          {totalLabel} <span className="ms-1 font-medium text-(--btn-tone) tabular-nums">{pay(total, true)}</span>
        </p>
        <span className="ms-auto flex @sm:ms-0">
          <Button
            {...looks}
            size="small"
            variant="quiet"
            icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
            aria-label="The month before"
            onClick={() => go(-1)}
          />
          <Button
            {...looks}
            size="small"
            variant="quiet"
            icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
            aria-label="The next month"
            onClick={() => go(1)}
          />
        </span>
      </div>
      {head}
      <div className={cn(aside && "@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_15rem]")}>
        <table className="w-full table-fixed border-collapse" aria-label={`${label}, ${title}`}>
          <thead>
            <tr>
              {weekdayNames(weeks[0], locale).map((name, index) => (
                <th key={index} scope="col" className="py-1.5 text-[0.75rem] font-normal text-(--btn-muted)">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            onKeyDown={(event) => {
              const next = (event.target as HTMLElement).matches("[data-item]") ? rove(event) : null;
              if (next) setStop(next);
            }}
          >
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((day) => {
                  const inside = monthOf(day) === monthOf(month) && yearOf(day) === yearOf(month);
                  const list = due.get(day) ?? [];
                  const number = (
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full",
                        fact,
                        day === today ? "bg-(--btn-live-solid) font-medium text-(--btn-live-on)" : "text-(--btn-muted)",
                        !inside && "opacity-40",
                      )}
                    >
                      {dateOf(day)}
                    </span>
                  );
                  return (
                    <td
                      key={day}
                      className="h-14 border-t border-(--btn-line) p-0 align-top not-first:border-s @md:h-19"
                    >
                      {list.length === 0 ? (
                        <div className="p-1">{number}</div>
                      ) : (
                        <Popover
                          {...looks}
                          align="center"
                          title={sayDay(day, locale)}
                          className="w-64"
                          content={
                            <ul ref={onScreen} role="list" className="kazi-list m-0 grid list-none gap-2.5 p-0">
                              {list.map((item) => (
                                <li key={item.id} className="flex items-center gap-2.5">
                                  <Mark item={item} size={28} looks={looks} />
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium">{item.name}</span>
                                    <span className="block text-[0.8125rem] leading-snug text-(--btn-muted)">
                                      {often[item.every ?? "month"]}
                                    </span>
                                  </span>
                                  <span className="shrink-0 tabular-nums">{pay(item.price, true)}</span>
                                </li>
                              ))}
                              {list.length > 1 && (
                                <li className="flex justify-between border-t border-(--btn-line) pt-2.5 text-(--btn-muted)">
                                  <span>Together</span>
                                  <span className="tabular-nums">
                                    {pay(
                                      list.reduce((sum, { price }) => sum + price, 0),
                                      true,
                                    )}
                                  </span>
                                </li>
                              )}
                            </ul>
                          }
                        >
                          <button
                            type="button"
                            data-item={day}
                            tabIndex={day === reached ? 0 : -1}
                            onFocus={() => setStop(day)}
                            aria-label={`${sayDay(day, locale, false)}: ${list.map(({ name }) => name).join(", ")}, ${pay(list.reduce((sum, { price }) => sum + price, 0))}`}
                            className={cn(
                              "flex size-full min-h-14 cursor-pointer flex-col items-start justify-between gap-1 p-1 transition-colors duration-150 hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft) @md:min-h-19",
                              lineInside,
                            )}
                          >
                            {number}
                            <span className="flex items-center gap-1 px-0.5 pb-0.5">
                              <span className="hidden gap-1 @md:flex">
                                {list.slice(0, 2).map((item) => (
                                  <Mark key={item.id} item={item} size={22} looks={looks} />
                                ))}
                              </span>
                              <span className="@md:hidden">
                                <Mark item={list[0]} size={20} looks={looks} />
                              </span>
                              {list.length > 1 && (
                                <span className={cn("text-(--btn-muted) @md:hidden", fact)}>+{list.length - 1}</span>
                              )}
                              {list.length > 2 && (
                                <span className={cn("hidden text-(--btn-muted) @md:inline", fact)}>
                                  +{list.length - 2}
                                </span>
                              )}
                            </span>
                          </button>
                        </Popover>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {aside && <div className="border-t border-(--btn-line) @2xl:border-s">{aside(today)}</div>}
      </div>
    </div>
  );
}
