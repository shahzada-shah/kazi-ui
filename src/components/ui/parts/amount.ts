/* Amounts of money, as people of a country write them. */

type Marks = { group: string; decimal: string; places: number; sign: string; code: string; after: boolean };

/** How this currency is written there. */
export function marksOf(locale: string, currency: string): Marks {
  const style = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" });
  const parts = style.formatToParts(-1234567.8);
  const find = (type: string) => parts.find((part) => part.type === type)?.value;
  const at = (type: string) => parts.findIndex((part) => part.type === type);
  return {
    group: find("group") ?? "",
    decimal:
      find("decimal") ??
      new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === "decimal")?.value ??
      ".",
    places: style.resolvedOptions().maximumFractionDigits ?? 2,
    sign: find("currency") ?? currency,
    code: currency,
    after: at("currency") > at("integer"),
  };
}

/** The number in what was typed, or nothing. */
export function readAmount(text: string, { decimal, places }: Marks) {
  const [whole, ...rest] = text.split(decimal);
  const digits = (part: string) => part.replace(/[^0-9]/g, "");
  if (!digits(whole) && !digits(rest.join(""))) return null;
  const value = Number(`${digits(whole) || "0"}.${digits(rest.join("")).slice(0, places) || "0"}`);
  return /^\s*[-−]/.test(text) ? -value : value;
}

/** What was typed, with the marks where they belong. A mark at the end stays, since more may come. */
export function tidyAmount(text: string, locale: string, marks: Marks, below: boolean) {
  const { decimal, places } = marks;
  const at = places ? text.indexOf(decimal) : -1;
  const whole = (at < 0 ? text : text.slice(0, at))
    .replace(/[^0-9]/g, "")
    .replace(/^0+(?=\d)/, "")
    .slice(0, 15);
  const minus = below && /^\s*[-−]/.test(text) ? "-" : "";
  if (!whole && at < 0) return minus;
  const grouped = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(Number(whole || 0));
  return `${minus}${grouped}${
    at < 0
      ? ""
      : decimal +
        text
          .slice(at + 1)
          .replace(/[^0-9]/g, "")
          .slice(0, places)
  }`;
}

/** An amount at rest, with all of its places. */
export const showAmount = (value: number, locale: string, { places }: Marks) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format(value);
