"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Badge } from "./badge";
import { dress } from "./parts/dress";
import { money } from "./parts/money";

export type PriceDisplayProps = Omit<ComponentProps<"span">, "children"> &
  Look & {
    /** The price. */
    value?: number;
    /** What it was before. It is struck through. */
    compareAt?: number;
    /** What people save, on a badge: as a share, as an amount, or not at all. */
    saving?: "percent" | "amount" | "none";
    /** How often it is paid, or for what: `month`, `year`, `seat`. */
    per?: string;
    /** Small words before it, such as `From`. */
    lead?: ReactNode;
    /** Small words under it, such as `Billed each year`. */
    note?: ReactNode;
    /** Raises the small digits, leaves them on the line, or drops them when they are zero. */
    cents?: "raised" | "line" | "auto";
    /** How large it is. */
    size?: "small" | "medium" | "large";
    /** The currency, such as `USD`. */
    currency?: string;
    /** The language it is written in. */
    locale?: string;
  };

const short: Record<string, string> = { month: "mo", year: "yr", week: "wk", hour: "hr" };
const sizes = { small: "text-[0.9375rem]", medium: "text-[1.25rem]", large: "text-[2rem] tracking-[-0.03em]" };

export function PriceDisplay({
  value = 0,
  compareAt,
  saving = "percent",
  per,
  lead,
  note,
  cents = "auto",
  size = "medium",
  currency = "USD",
  locale = "en-US",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PriceDisplayProps) {
  const even = cents !== "auto";
  const said = money(value, currency, locale, even);
  const less = compareAt !== undefined && compareAt > value ? compareAt - value : 0;
  const saved =
    !less || saving === "none"
      ? undefined
      : saving === "percent"
        ? new Intl.NumberFormat(locale, { style: "percent" }).format(less / compareAt!)
        : money(less, currency, locale);
  const digits =
    cents === "auto" && Number.isInteger(value) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};
  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    ...digits,
  }).formatToParts(value);
  return (
    <span
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "inline-grid min-w-0 gap-0.5 text-start")}
    >
      <span className="sr-only">
        {[
          less ? `Now ${said}` : said,
          per && `per ${per}`,
          less > 0 && `, was ${money(compareAt!, currency, locale, even)}`,
          saved && `, ${saved} less`,
        ]
          .filter(Boolean)
          .join(" ")
          .replaceAll(" ,", ",")}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-none font-medium tabular-nums",
          sizes[size],
        )}
      >
        {lead && <span className="text-[0.8125rem] font-normal tracking-normal text-(--btn-muted)">{lead}</span>}
        <span className="inline-flex items-baseline whitespace-nowrap">
          {parts.map(({ type, value: text }, index) => {
            // The point goes when the small digits are raised: their height says enough.
            if (cents === "raised" && type === "decimal") return null;
            if (cents === "raised" && type === "fraction")
              return (
                <span key={index} className="ms-px self-start text-[0.55em] leading-[1.75] text-(--btn-muted)">
                  {text}
                </span>
              );
            return <span key={index}>{text}</span>;
          })}
          {per && (
            <span className="ms-1 text-[max(0.45em,0.8125rem)] font-normal tracking-normal text-(--btn-muted)">
              / {short[per] ?? per}
            </span>
          )}
        </span>
        {less > 0 && (
          <s
            className={cn(
              "font-normal text-(--btn-muted)",
              size === "large" ? "text-[0.5em] tracking-normal" : "text-[0.8em]",
            )}
          >
            {money(compareAt!, currency, locale, even)}
          </s>
        )}
        {saved && (
          <Badge
            {...{ accent, theme, motion, corners }}
            size="small"
            tone="success"
            className="self-center tracking-normal"
          >
            −{saved}
          </Badge>
        )}
      </span>
      {note && <span className="text-[0.8125rem] leading-snug text-(--btn-muted)">{note}</span>}
    </span>
  );
}
