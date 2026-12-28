"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Timestamp } from "../timestamp";
import { useStill } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { ChevronDownIcon } from "./signs";

export type ActivityItem = {
  id: string;
  /** Who did it. Their name starts the sentence. */
  who?: string;
  /** A picture of them. Without one it is their initials. */
  avatar?: string;
  /** Stands in place of a person, for what happened by itself. */
  icon?: ReactNode;
  /** The rest of the sentence. */
  text: ReactNode;
  /** When it was. */
  date: Date | string | number;
  /** What kind it is, for the filter. */
  type?: string;
  /** More about it, which opens under the sentence. */
  detail?: ReactNode;
};

export type ActivityBaseProps<Item extends ActivityItem = ActivityItem> = SettingCardProps & {
  /** What happened, in any order. */
  items?: readonly Item[];
  /** What each kind is called in the filter. Left out, the kinds are named as they are. */
  types?: Readonly<Record<string, string>>;
  /** Leaves out the filter. */
  hideFilter?: boolean;
  /** Which kind shows, when you keep that yourself. Empty shows all of them. */
  type?: string;
  /** Runs when someone picks another kind. */
  onTypeChange?: (type: string) => void;
  /** What it says when nothing happened. */
  empty?: ReactNode;
  /** The time zone the days are counted in. Left out, it is the one of the reader. */
  timeZone?: string;
  /** How dates are written, by language. */
  locale?: string;
};

const NOTHING: readonly never[] = [];
const dayOf = (date: Date, timeZone?: string) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
};

export function ActivityBase<Item extends ActivityItem = ActivityItem>({
  title = "Activity",
  items = NOTHING,
  types,
  hideFilter = false,
  type,
  onTypeChange,
  empty = "Nothing has happened yet",
  timeZone,
  locale = "en-US",
  end,
  first,
  mark,
  said,
  ...props
}: ActivityBaseProps<Item> & {
  /** Stands at the end of the title, before the filter. */
  end?: ReactNode;
  /** Stands over the first day. */
  first?: ReactNode;
  /** Stands at the end of a sentence. */
  mark?: (item: Item) => ReactNode;
  said?: string;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const clock = useNow(60000);
  const [kept, setKept] = useState("");
  const [open, setOpen] = useState<readonly string[]>([]);
  const kind = type ?? kept;
  const kinds = [...new Set(items.flatMap((item) => item.type ?? []))];
  // The server does not know where the reader is, so it counts the days everywhere has in common.
  const zone = timeZone ?? (clock === null ? "UTC" : undefined);
  const now = clock === null ? "" : dayOf(new Date(clock), zone);
  const shown = items
    .filter((item) => !kind || item.type === kind)
    .map((item) => ({ item, date: new Date(item.date) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const days = new Map<string, Item[]>();
  for (const { item, date } of shown) {
    const day = dayOf(date, zone);
    days.set(day, [...(days.get(day) ?? []), item]);
  }
  const nameOf = (day: string) => {
    const at = Date.parse(`${day}T12:00:00Z`);
    const away = now ? Math.round((at - Date.parse(`${now}T12:00:00Z`)) / 86400000) : -9;
    if (away === 0 || away === -1) {
      const word = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(away, "day");
      return word[0].toUpperCase() + word.slice(1);
    }
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: now && day.slice(0, 4) !== now.slice(0, 4) ? "numeric" : undefined,
      timeZone: "UTC",
    }).format(at);
  };
  const filter = !hideFilter && kinds.length > 1 && (
    <ChoiceMenu
      looks={looks}
      label="Show"
      value={kind}
      choices={[{ value: "", label: "All" }, ...kinds.map((each) => ({ value: each, label: types?.[each] ?? each }))]}
      onChoose={(next) => {
        setKept(next);
        onTypeChange?.(next);
      }}
      variant="quiet"
      align="end"
    />
  );
  return (
    <SettingCard
      {...props}
      title={title}
      name="Activity"
      said={said}
      end={
        (end || filter) && (
          <span className="-me-2 inline-flex items-center gap-1">
            {end}
            {filter}
          </span>
        )
      }
    >
      {first}
      {[...days].map(([day, each]) => (
        <section key={day} aria-label={nameOf(day)}>
          <h4 className="border-t border-(--btn-line) px-(--in) pt-3 pb-1 text-[0.8125rem] font-normal text-(--btn-muted)">
            {nameOf(day)}
          </h4>
          <ul ref={onScreen} className="kazi-list m-0 list-none p-0 pb-1.5">
            {each.map((item) => {
              const opened = open.includes(item.id);
              return (
                <li key={item.id} className="px-(--in) py-2">
                  <div className="flex items-start gap-3">
                    {item.who || !item.icon ? (
                      <Avatar {...looks} name={item.who ?? "?"} src={item.avatar} size={28} aria-hidden />
                    ) : (
                      <span
                        aria-hidden
                        className="grid size-7 shrink-0 place-items-center rounded-full bg-(--btn-soft) text-(--btn-muted)"
                      >
                        {item.icon}
                      </span>
                    )}
                    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-1">
                      <p className="min-w-0 leading-normal text-pretty text-(--btn-muted) [&_b]:font-medium [&_b]:text-(--btn-text)">
                        {item.who && <b>{item.who}</b>} {item.text}
                      </p>
                      <Timestamp
                        {...looks}
                        value={item.date}
                        timeZone={timeZone}
                        locale={locale}
                        detail={day === now ? "both" : "time"}
                        format={day === now ? "auto" : "absolute"}
                        className="text-[0.75rem] text-(--btn-muted)"
                      />
                      {mark?.(item)}
                    </div>
                    {item.detail && (
                      <Button
                        {...looks}
                        size="small"
                        variant="quiet"
                        className="-my-0.5"
                        aria-expanded={opened}
                        aria-controls={`${id}-${item.id}`}
                        aria-label={`More: ${[item.who, typeof item.text === "string" ? item.text : ""].filter(Boolean).join(" ") || "this"}`}
                        icon={
                          <ChevronDownIcon
                            className={cn(opened && "rotate-180", !still && "transition-transform duration-200")}
                          />
                        }
                        onClick={() => setOpen(opened ? open.filter((one) => one !== item.id) : [...open, item.id])}
                      />
                    )}
                  </div>
                  {item.detail && (
                    <Reveal id={`${id}-${item.id}`} open={opened} still={still}>
                      <div className="mt-2 ms-10 rounded-[min(0.625rem,var(--btn-corner))] bg-(--btn-soft) px-3 py-2.5 leading-normal text-pretty">
                        {item.detail}
                      </div>
                    </Reveal>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {shown.length === 0 && <Nothing>{items.length ? "Nothing of this kind" : empty}</Nothing>}
    </SettingCard>
  );
}
/** For what stands over the first day. */
export const activityRow = settingRow;
