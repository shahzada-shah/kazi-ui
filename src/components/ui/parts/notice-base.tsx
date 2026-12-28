"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { addDays, sayDay } from "../calendar-dates";
import { fact, lineInside } from "./button-parts";
import { halfDays, writeTime } from "./day-time";
import { BellIcon, CheckIcon } from "./signs";
import { dress, panel } from "./dress";

export type Notice = {
  id: string;
  title: ReactNode;
  /** More about it, in a line or two. */
  detail?: ReactNode;
  /** When it came, as `"2026-06-24T09:20"`. */
  time?: string;
  /** Nobody has seen it yet. */
  unread?: boolean;
  /** What kind it is, such as Tickets. */
  type?: string;
  /** An icon or a small Avatar before it. */
  icon?: ReactNode;
  /** Makes it a link. */
  href?: string;
};

export type NoticeBaseProps = Omit<ComponentProps<"section">, "title" | "children"> &
  Look & {
    /** What came, newest first. */
    items?: readonly Notice[];
    /** What stands at the top. */
    title?: string;
    /** Runs when someone opens one. It then counts as read. */
    onItemPress?: (item: Notice) => void;
    /** Runs with the ids of the ones that were marked as read. */
    onRead?: (ids: string[]) => void;
    /** Shown when there is nothing. */
    empty?: ReactNode;
    /** Decides how days and times are written. */
    locale?: string;
    /** What it says in its small parts. */
    labels?: { today?: string; yesterday?: string; earlier?: string; read?: string; readAll?: string; unread?: string };
  };

export type NoticeGroup = { name: string; items: readonly Notice[] };

export function NoticeBase({
  items = [],
  title = "Notifications",
  onItemPress,
  onRead,
  empty = "Nothing new. You have seen it all.",
  locale = "en-US",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  bar,
  groupsOf,
  ...props
}: NoticeBaseProps & {
  /** Shown under the title, such as filters. */
  bar?: (items: readonly Notice[]) => ReactNode;
  /** Puts them in other groups than days. */
  groupsOf?: (items: readonly Notice[]) => readonly NoticeGroup[];
}) {
  const id = useId();
  const today = useToday();
  const [seen, setSeen] = useState<readonly string[]>([]);
  const all = items.map((item) => (seen.includes(item.id) ? { ...item, unread: false } : item));
  const open = all.filter((item) => item.unread).map((item) => item.id);
  const read = (ids: string[]) => {
    if (!ids.length) return;
    setSeen([...seen, ...ids]);
    onRead?.(ids);
  };
  const days = (): NoticeGroup[] => {
    // The server does not know what day it is.
    if (!today) return [{ name: "", items: all }];
    const day = (item: Notice) => item.time?.slice(0, 10) ?? "";
    const before = addDays(today, -1);
    return [
      { name: labels?.today ?? "Today", items: all.filter((item) => day(item) >= today) },
      { name: labels?.yesterday ?? "Yesterday", items: all.filter((item) => day(item) === before) },
      { name: labels?.earlier ?? "Earlier", items: all.filter((item) => day(item) < before) },
    ];
  };
  const groups = (groupsOf ? groupsOf(all) : days()).filter((group) => group.items.length > 0);
  const when = (time: string) =>
    time.slice(0, 10) < (today && addDays(today, -1))
      ? sayDay(time.slice(0, 10), locale, false)
      : writeTime(time.slice(11, 16), halfDays(locale));
  return (
    <section
      aria-labelledby={`${id}-title`}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        panel,
        "flex max-h-[32rem] w-full min-w-0 flex-col overflow-clip text-start text-sm",
      )}
    >
      <div className="flex min-h-12 items-center gap-2 border-b border-(--btn-line) ps-4 pe-2">
        <h3 id={`${id}-title`} className="font-semibold tracking-[-0.005em]">
          {title}
        </h3>
        <span role="status" className={cn("flex-1 whitespace-nowrap text-(--btn-muted)", fact)}>
          {open.length > 0 && `${open.length} ${labels?.unread ?? "unread"}`}
        </span>
        {open.length > 0 && (
          <Button size="small" variant="quiet" onClick={() => read(open)}>
            {labels?.readAll ?? "Mark all as read"}
          </Button>
        )}
      </div>
      {bar?.(all)}
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin]"
        onKeyDown={(event) => /^Arrow(Up|Down)$|^Home$|^End$/.test(event.key) && rove(event)}
      >
        {groups.length === 0 && (
          <div className="grid justify-items-center gap-3 px-6 py-12 text-center text-pretty text-(--btn-muted)">
            <BellIcon aria-hidden className="size-5" />
            {empty}
          </div>
        )}
        {groups.map((group, index) => (
          <div
            key={group.name || index}
            role={group.name ? "group" : undefined}
            aria-labelledby={group.name ? `${id}-${index}` : undefined}
          >
            {group.name && (
              <p
                id={`${id}-${index}`}
                className={cn("px-2.5 pb-1 text-[0.75rem] font-medium text-(--btn-muted)", index ? "pt-4" : "pt-2")}
              >
                {group.name}
              </p>
            )}
            <ul ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
              {group.items.map((item) => {
                const press = {
                  "data-item": item.id,
                  onClick: () => {
                    read(item.unread ? [item.id] : []);
                    onItemPress?.(item);
                  },
                  className: cn(
                    "flex min-w-0 flex-1 cursor-pointer gap-3 rounded-[min(0.625rem,var(--btn-corner))] py-2.5 ps-2.5 text-start text-inherit no-underline",
                    item.unread ? "pe-10" : "pe-2.5",
                    lineInside,
                  ),
                };
                const inside = (
                  <>
                    {item.icon && (
                      <span
                        aria-hidden
                        className="mt-0.5 grid size-8 shrink-0 place-items-center overflow-hidden rounded-[min(0.625rem,var(--btn-corner))] bg-(--btn-soft) text-(--btn-muted) [&_svg]:size-4"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span
                          className={cn(
                            "min-w-0 flex-1 text-pretty",
                            item.unread ? "font-medium" : "text-(--btn-muted)",
                          )}
                        >
                          {item.unread && <span className="sr-only">{`${labels?.unread ?? "unread"}: `}</span>}
                          {item.title}
                        </span>
                        {item.time && (
                          <time dateTime={item.time} className={cn("shrink-0 text-(--btn-muted)", fact)}>
                            {when(item.time)}
                          </time>
                        )}
                      </span>
                      {item.detail && (
                        <span className="mt-0.5 block text-[0.8125rem] leading-normal text-pretty text-(--btn-muted)">
                          {item.detail}
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li
                    key={item.id}
                    className="group/notice relative flex rounded-[min(0.625rem,var(--btn-corner))] transition-colors duration-150 hover:bg-(--btn-soft)"
                  >
                    {item.href ? (
                      <a {...press} href={item.href}>
                        {inside}
                      </a>
                    ) : (
                      <button {...press} type="button">
                        {inside}
                      </button>
                    )}
                    {item.unread && (
                      <button
                        type="button"
                        aria-label={labels?.read ?? "Mark as read"}
                        title={labels?.read ?? "Mark as read"}
                        onClick={() => read([item.id])}
                        className={cn(
                          "absolute end-1.5 top-1.5 grid size-7 cursor-pointer place-items-center rounded-(--btn-corner) text-(--btn-tone) hover:bg-(--btn-soft-hover) [&_svg]:size-3.5",
                          lineInside,
                        )}
                      >
                        <span aria-hidden className="size-2 rounded-full bg-current group-hover/notice:hidden" />
                        <CheckIcon aria-hidden className="hidden group-hover/notice:block" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
