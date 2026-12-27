/* Times as text, `"HH:MM"`, the same as in Calendar. */

const two = (part: number) => String(part).padStart(2, "0");
export const toTime = (minutes: number) => {
  const day = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${two(Math.floor(day / 60))}:${two(day % 60)}`;
};
export const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};
export const isTime = (time: unknown): time is string =>
  typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

/** Whether a language counts to twelve. */
export const halfDays = (locale: string) =>
  Boolean(new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12);

/** The way people write it: `2:30 PM`, or `14:30`. */
export function writeTime(time: string, halves: boolean) {
  if (!isTime(time)) return "";
  if (!halves) return time;
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}`;
}

/** Reads what someone types: `9`, `930`, `9.30`, `2:30 pm` or `14h30`. Null when it is not a time. */
export function readTime(text: string): string | null {
  const found =
    /^\s*(\d{1,2})(?:\s*[:.h]\s*(\d{2})|(\d{2}))?\s*h?\s*(?:([ap])\.?\s*m?\.?)?\s*$/i.exec(text) ??
    /^\s*(\d)(?:[:.h](\d{2})|(\d{2}))\s*(?:([ap])\.?\s*m?\.?)?\s*$/i.exec(text);
  if (!found) return null;
  let hour = Number(found[1]);
  const minute = Number(found[2] ?? found[3] ?? 0);
  const half = found[4]?.toLowerCase();
  if (half && (hour < 1 || hour > 12)) return null;
  if (half) hour = (hour % 12) + (half === "p" ? 12 : 0);
  return hour < 24 && minute < 60 ? `${two(hour)}:${two(minute)}` : null;
}
