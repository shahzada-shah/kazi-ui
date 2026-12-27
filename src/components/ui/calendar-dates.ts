/*
 * The date work behind Calendar.
 *
 * A day is text: "2026-06-24". There is no time zone in it, so a day picked in
 * Tokyo is the same day in New York.
 */

export type CalendarRange = { from: string | null; to: string | null };

/* ---------- Counting days ---------- */

const DAY = 86_400_000;
export const utc = (day: string) => new Date(`${day.slice(0, 10)}T00:00:00Z`);
const text = (date: Date) => date.toISOString().slice(0, 10);

/** `month` counts from 0, and can run past the year. */
export const dayOf = (year: number, month: number, day: number) => text(new Date(Date.UTC(year, month, day)));

export const yearOf = (day: string) => Number(day.slice(0, 4));
export const monthOf = (day: string) => Number(day.slice(5, 7)) - 1;
export const dateOf = (day: string) => Number(day.slice(8, 10));

/** 0 is Sunday. */
export const weekday = (day: string) => utc(day).getUTCDay();
export const addDays = (day: string, count: number) => text(new Date(utc(day).getTime() + count * DAY));
export const monthStart = (day: string) => `${day.slice(0, 7)}-01`;
export const monthEnd = (day: string) => dayOf(yearOf(day), monthOf(day) + 1, 0);
export const weekStartOf = (day: string, first: number) => addDays(day, -((weekday(day) - first + 7) % 7));
/** Both ends count: one day is 1. */
export const countDays = (from: string, to: string) => Math.round((utc(to).getTime() - utc(from).getTime()) / DAY) + 1;

/** January 31 and a month is the last day of February. */
export function addMonths(day: string, count: number) {
  const start = dayOf(yearOf(day), monthOf(day) + count, 1);
  return dayOf(yearOf(start), monthOf(start), Math.min(dateOf(day), dateOf(monthEnd(start))));
}

/** The number of a week, counted the ISO way: week 1 has the year's first Thursday. */
export function weekNumber(day: string) {
  const thursday = addDays(weekStartOf(day, 1), 3);
  return Math.ceil(countDays(`${thursday.slice(0, 4)}-01-01`, thursday) / 7);
}

/** The weeks a month touches, each with seven days. With `six`, every month gets as many. */
export function weeksOf(month: string, first: number, six = false) {
  const weeks: string[][] = [];
  for (
    let day = weekStartOf(monthStart(month), first);
    day <= monthEnd(month) || (six && weeks.length < 6);
    day = addDays(day, 7)
  ) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(day, index)));
  }
  return weeks;
}

const SUNDAY = "US CA MX BR JP KR TW HK IL IN ZA PH TH SG CO PE VE AR CL SA ID".split(" ");
const SATURDAY = "AE EG DZ IQ JO KW QA OM BH LY SY".split(" ");
const REGIONS: Record<string, string> = {
  en: "US",
  ja: "JP",
  ko: "KR",
  he: "IL",
  hi: "IN",
  th: "TH",
  ar: "EG",
  pt: "PT",
};

/** The day a week starts on, for a locale such as "en-GB". */
export function firstWeekday(locale: string) {
  const [language, ...rest] = locale.split("-");
  const region = rest.find((part) => /^[A-Z]{2}$/.test(part)) ?? REGIONS[language] ?? "";
  if (SATURDAY.includes(region)) return 6;
  return SUNDAY.includes(region) ? 0 : 1;
}

/* ---------- Words ---------- */

const formatters = new Map<string, Intl.DateTimeFormat>();

export function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let found = formatters.get(key);
  if (!found) formatters.set(key, (found = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })));
  return found;
}

/** Browsers and servers disagree on which narrow space to use, so all of them become plain ones. */
export const plain = (text: string) => text.replace(/[\u00a0\u2009\u202f]/g, " ");

export const formatDay = (day: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  plain(formatter(locale, options).format(utc(day)));

/** Names above the columns: three letters, or one where three do not tell the days apart. */
export function weekdayNames(week: string[], locale: string) {
  const names = week.map((day) => formatDay(day, locale, { weekday: "short" }).slice(0, 3));
  return new Set(names).size === week.length ? names : week.map((day) => formatDay(day, locale, { weekday: "narrow" }));
}

/* ---------- What a value means ---------- */

/** What the calendar needs to know about the values it picks. `days` leaves out anything that is not a day. */
export type CalendarRules<Value> = {
  kind: "day" | "range" | "days";
  empty: Value;
  days: (value: Value) => string[];
  isDone: (value: Value) => boolean;
  isAllowed: (value: Value) => boolean;
  /** What a value becomes when a day is pressed. */
  pick: (value: Value, day: string) => Value;
  /** The value from one day to another, after a drag. */
  span: (value: Value, start: string, end: string) => Value;
  read: (typed: string) => Value | null;
  say: (value: Value) => string;
  /** The value as a form sends it. */
  send: (value: Value) => string;
};

export type CalendarLimits = {
  min?: string;
  max?: string;
  unavailable?: (day: string) => boolean;
  minDays?: number;
  maxDays?: number;
  unbroken?: boolean;
};

export const isBlocked = (day: string, { min, max, unavailable }: CalendarLimits) =>
  Boolean((min && day < min.slice(0, 10)) || (max && day > max.slice(0, 10)) || unavailable?.(day));

/** Whether a range can run between two days, in either order. */
export function rangeFits(start: string, end: string, limits: CalendarLimits) {
  const [from, to] = start < end ? [start, end] : [end, start];
  const length = countDays(from, to);
  if (isBlocked(from, limits) || isBlocked(to, limits)) return false;
  if (length < (limits.minDays ?? 1) || length > (limits.maxDays ?? Infinity)) return false;
  if (limits.unbroken) for (let day = from; day < to; day = addDays(day, 1)) if (isBlocked(day, limits)) return false;
  return true;
}

export function spanDays(start: string, end: string): CalendarRange {
  return start < end ? { from: start, to: end } : { from: end, to: start };
}

export const dayRules = (limits: CalendarLimits, locale: string, today: string): CalendarRules<string | null> => ({
  kind: "day",
  empty: null,
  days: (value) => (value ? [value.slice(0, 10)] : []),
  isDone: Boolean,
  isAllowed: (value) => !value || !isBlocked(value, limits),
  pick: (_, day) => day,
  span: (_, __, end) => end,
  read: (typed) => readDay(tidy(typed), { locale, today }),
  say: (value) => sayDay(value, locale),
  send: (value) => value ?? "",
});

export const rangeRules = (limits: CalendarLimits, locale: string, today: string): CalendarRules<CalendarRange> => ({
  kind: "range",
  empty: { from: null, to: null },
  days: ({ from, to }) => [from, to].flatMap((day) => (day ? [day.slice(0, 10)] : [])),
  isDone: ({ from, to }) => Boolean(from && to),
  isAllowed: ({ from, to }) => !from || (to ? rangeFits(from, to, limits) : !isBlocked(from, limits)),
  // A day the range cannot reach starts a new one, so nobody gets stuck.
  pick: ({ from, to }, day) =>
    !from || to || !rangeFits(from, day, limits) ? { from: day, to: null } : spanDays(from, day),
  span: (_, start, end) => spanDays(start, end),
  read: (typed) => readSpan(tidy(typed), { locale, today }),
  say: (value) => saySpan(value, locale),
  send: ({ from, to }) => (from ? `${from}/${to ?? ""}` : ""),
});

const written = (year: boolean): Intl.DateTimeFormatOptions => ({
  month: "short",
  day: "numeric",
  ...(year && { year: "numeric" }),
});

/** "Jun 24, 2026" */
export const sayDay = (day: string | null, locale: string, year = true) =>
  day ? formatDay(day, locale, written(year)) : "";

/** "Jun 24 – 30, 2026" */
export function saySpan({ from, to }: CalendarRange, locale: string, year = true) {
  if (!from) return "";
  if (!to) return `${sayDay(from, locale, year)} –`;
  if (from === to) return sayDay(from, locale, year);
  const format = formatter(locale, written(year));
  // Leaves out what both ends share. Older phones cannot, so they get both in full.
  return typeof format.formatRange === "function"
    ? plain(format.formatRange(utc(from), utc(to)))
    : `${sayDay(from, locale, year)} – ${sayDay(to, locale, year)}`;
}

/* ---------- Reading a date someone types ---------- */

export type ReadingContext = { today: string; locale: string };

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
/** Finds a word by its first letters, three at least. */
export const startsOne = (names: string[], word: string) =>
  word.length < 3 ? -1 : names.findIndex((name) => name.startsWith(word));

export function monthNamed(word: string, locale: string) {
  const english = startsOne(MONTHS, word === "sept" ? "sep" : word);
  if (english >= 0) return english;
  const plain = (name: string) => name.toLowerCase().replace(/\./g, "");
  return startsOne(
    MONTHS.map((_, index) => plain(formatDay(dayOf(2024, index, 1), locale, { month: "long" }))),
    word,
  );
}

/** A real day, or null for one such as February 30. */
function real(year: number, month: number, date: number) {
  const full = year < 100 ? 2000 + year : year;
  if (month < 0 || month > 11 || date < 1 || date > 31 || full < 1000 || full > 9999) return null;
  const day = dayOf(full, month, date);
  return monthOf(day) === month ? day : null;
}

/** Without a year, the one closest to today is meant. */
function nearest(today: string, month: number, date: number) {
  const options = [-1, 0, 1].flatMap((away) => real(yearOf(today) + away, month, date) ?? []);
  const away = (day: string) => Math.abs(countDays(today, day) - 1);
  return options.sort((a, b) => away(a) - away(b))[0] ?? null;
}

/** Whether a locale writes the day before the month. */
const dayFirst = (locale: string) => {
  const parts = formatter(locale, { year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(utc("2026-06-24"))
    .map(({ type }) => type);
  return parts.indexOf("day") < parts.indexOf("month");
};

/** One day, such as "24 june", "6/24" or "2026-06-24". Bare days count from `near`. */
export function readDay(said: string, { today, locale }: ReadingContext, near = today): string | null {
  let found: RegExpMatchArray | null;

  if ((found = said.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return real(+found[1], +found[2] - 1, +found[3]);
  if ((found = said.match(/^(\d{1,2})([-/.])(\d{1,2})(?:[-/.](\d{4}|\d{2}))?\.?$/))) {
    const [month, date] =
      dayFirst(locale) || found[2] === "." ? [+found[3] - 1, +found[1]] : [+found[1] - 1, +found[3]];
    return found[4] ? real(+found[4], month, date) : nearest(near, month, date);
  }
  if ((found = said.match(/^(\d{1,2})(?:st|nd|rd|th)?$/))) {
    const date = +found[1];
    const here = real(yearOf(near), monthOf(near), date);
    const later = addMonths(monthStart(near), 1);
    return here && here >= near ? here : real(yearOf(later), monthOf(later), date);
  }

  const nameFirst = said.match(/^([^\s\d/-]+) (\d{1,2})(?:st|nd|rd|th)?(?: (\d{4}|\d{2}))?$/);
  const dateFirst = said.match(/^(\d{1,2})(?:st|nd|rd|th)? (?:of |de )?([^\s\d/-]+)(?: (?:de )?(\d{4}|\d{2}))?$/);
  if (nameFirst || dateFirst) {
    const [name, date, year] = nameFirst ? nameFirst.slice(1) : [dateFirst![2], dateFirst![1], dateFirst![3]];
    const index = monthNamed(name, locale);
    if (index < 0) return null;
    return year ? real(+year, index, +date) : nearest(near, index, +date);
  }
  // "June" or "June 2027" is its first day.
  if ((found = said.match(/^([^\s\d/-]+)(?: (\d{4}))?$/))) {
    const index = monthNamed(found[1], locale);
    if (index >= 0) return found[2] ? real(+found[2], index, 1) : nearest(near, index, 1);
  }
  return null;
}

/** Two days, such as "24 to 30 june". `read` reads each of them. */
export function readSpan(
  said: string,
  context: ReadingContext,
  read = (said: string, near?: string) => readDay(said, context, near),
): CalendarRange | null {
  let found: RegExpMatchArray | null;

  // The month, and the year, can be written once: "jun 24 - 30" and "24 - 30 jun 2026".
  if ((found = said.match(/^([^\s\d/-]+) (\d{1,2}) ?(?:-|to) ?(\d{1,2})( \d{4})?$/)))
    return pair(`${found[1]} ${found[2]}${found[4] ?? ""}`, `${found[1]} ${found[3]}${found[4] ?? ""}`);
  if ((found = said.match(/^(\d{1,2}) ?(?:-|to) ?(\d{1,2}) ([^\s\d/-]+)( \d{4})?$/)))
    return pair(`${found[1]} ${found[3]}${found[4] ?? ""}`, `${found[2]} ${found[3]}${found[4] ?? ""}`);
  const sides = said.split(/ - | to | until | till | through | \.\. /);
  if (sides.length === 2) return pair(sides[0], sides[1]);

  // A month on its own is all of it.
  if (/^[^\s\d/-]+( \d{4})?$/.test(said) && monthNamed(said.split(" ")[0], context.locale) >= 0) {
    const from = read(said);
    return !from ? null : { from, to: monthEnd(from) };
  }
  const from = read(said);
  return !from ? null : { from, to: null };

  function pair(first: string, second: string): CalendarRange | null {
    const from = read(first);
    if (!from) return null;
    const to = read(second, from);
    if (!to) return null;
    if (from <= to) return { from, to };
    // "Dec 28 to Jan 3 2027" starts the year before.
    const earlier =
      / \d{4}$/.test(second) && !/\d{4}/.test(first)
        ? real(yearOf(to) - (first && monthOf(from) > monthOf(to) ? 1 : 0), monthOf(from), dateOf(from))
        : null;
    return earlier && earlier <= to ? { from: earlier, to } : { from: to, to: from };
  }
}

/** The same words without what makes no difference. */
export function tidy(typed: string) {
  return (
    typed
      .toLowerCase()
      .replace(/[\u2009\u202f\u00a0]/g, " ")
      .replace(/\s*[–—]\s*/g, " - ")
      .replace(/[,\s]+/g, " ")
      // A dot after a word or before a space is only punctuation.
      .replace(/([^\s\d])\./g, "$1")
      .replace(/\.(?=\s)/g, "")
      // The name of a day in front of a date adds nothing.
      .replace(/\b(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)? (?!at )(?=[^\s\d/-]+ \d|\d)/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}
