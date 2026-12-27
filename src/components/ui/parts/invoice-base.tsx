"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Badge } from "../badge";
import { Button } from "../button";
import { formatDay } from "../calendar-dates";
import { fact } from "./button-parts";
import type { Tone } from "./button-props";
import { dress, panel } from "./dress";
import { money } from "./money";
import { DownloadIcon, PrinterIcon } from "./signs";

export type InvoiceStatus = "draft" | "open" | "paid" | "overdue" | "void";
export type InvoiceLine = {
  label: string;
  /** A quieter line under it. */ detail?: ReactNode;
  /** What one costs. */ price: number;
  quantity?: number;
};
export type InvoiceRow = { label: string; value: number };
export type InvoiceParty = { name: string; /** Such as the street and the city. */ lines?: readonly string[] };
export type InvoiceBaseProps = Omit<ComponentProps<"article">, "children"> &
  Look & {
    /** Its number, as people quote it. */
    number?: string;
    status?: InvoiceStatus;
    /** The day it was written, such as `"2026-06-01"`. */
    issued?: string;
    /** The day it has to be paid. */
    due?: string;
    /** Who writes it. */
    from?: InvoiceParty;
    /** Who pays it. */
    to?: InvoiceParty;
    /** What is on it. */
    lines?: readonly InvoiceLine[];
    /** What comes on top of the subtotal, such as tax. A discount is below zero. */
    rows?: readonly InvoiceRow[];
    /** Adds a button to save it. */
    onDownload?: () => void;
    /** Adds a button to print it. */
    onPrint?: () => void;
    /** A line at the end, such as how to pay. */
    note?: ReactNode;
    /** What it is called: an invoice, or a receipt. */
    kind?: string;
    /** The currency, such as `USD`. */
    currency?: string;
    /** The language of the dates and amounts. */
    locale?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  draft: "Draft",
  open: "Open",
  paid: "Paid",
  overdue: "Overdue",
  void: "Void",
  issued: "Issued",
  due: "Due",
  from: "From",
  to: "To",
  item: "Item",
  quantity: "Qty",
  price: "Price",
  amount: "Amount",
  subtotal: "Subtotal",
  total: "Total",
  download: "Download",
  print: "Print",
};
const tones: Record<InvoiceStatus, Exclude<Tone, "info"> | "neutral"> = {
  draft: "neutral",
  open: "neutral",
  paid: "success",
  overdue: "danger",
  void: "neutral",
};

export function InvoiceBase({
  number = "–",
  status = "open",
  issued,
  due,
  from,
  to,
  lines = [],
  rows = [],
  onDownload,
  onPrint,
  note,
  kind = "Invoice",
  currency = "USD",
  locale = "en-US",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tax,
  foot,
  ...props
}: InvoiceBaseProps & {
  /** Takes the place of a row under the subtotal. */
  tax?: (row: InvoiceRow, pay: (value: number) => string) => ReactNode;
  /** Stands at the very end. */
  foot?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const pay = (value: number) => money(value, currency, locale, true);
  const day = (date: string) => formatDay(date, locale, { month: "short", day: "numeric", year: "numeric" });
  const subtotal = lines.reduce((sum, { price, quantity = 1 }) => sum + price * quantity, 0);
  const total = rows.reduce((sum, { value }) => sum + value, subtotal);
  const facts = [issued && [say.issued, day(issued)], due && [say.due, day(due)]].filter(Boolean) as [string, string][];
  const parties = [from && [say.from, from], to && [say.to, to]].filter(Boolean) as [string, InvoiceParty][];
  return (
    <article
      aria-label={`${kind} ${number}`}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pt-4 pb-4">
        <div className="me-auto min-w-0">
          <h3 className="text-[0.8125rem] text-(--btn-muted)">{kind}</h3>
          <p className="flex items-center gap-2.5">
            <span className="truncate font-mono text-[1rem] font-medium tracking-tight">{number}</span>
            <Badge
              {...looks}
              size="small"
              tone={tones[status]}
              variant={status === "draft" || status === "void" ? "outline" : undefined}
            >
              {say[status]}
            </Badge>
          </p>
        </div>
        <div className="flex gap-1.5 print:hidden">
          {onPrint && (
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<PrinterIcon />}
              aria-label={say.print}
              onClick={onPrint}
            />
          )}
          {onDownload && (
            <>
              <Button
                {...looks}
                size="small"
                variant="soft"
                icon={<DownloadIcon />}
                onClick={onDownload}
                className="hidden @md:inline-flex"
              >
                {say.download}
              </Button>
              <Button
                {...looks}
                size="small"
                variant="quiet"
                icon={<DownloadIcon />}
                aria-label={say.download}
                onClick={onDownload}
                className="@md:hidden"
              />
            </>
          )}
        </div>
      </header>
      {(facts.length > 0 || parties.length > 0) && (
        <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-(--btn-line) px-5 py-4 @lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
          {parties.map(([label, { name, lines: more = [] }]) => (
            <div key={label} className="min-w-0">
              <dt className="mb-0.5 text-[0.8125rem] text-(--btn-muted)">{label}</dt>
              <dd className="m-0">
                <span className="font-medium">{name}</span>
                {more.map((each) => (
                  <span key={each} className="block break-words text-(--btn-muted)">
                    {each}
                  </span>
                ))}
              </dd>
            </div>
          ))}
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="mb-0.5 text-[0.8125rem] text-(--btn-muted)">{label}</dt>
              <dd className={cn("m-0", label === say.due && status === "overdue" && "text-(--btn-red)")}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <table className="w-full border-collapse border-t border-(--btn-line)">
        <caption className="sr-only">
          {kind} {number}
        </caption>
        <thead className="text-[0.8125rem] text-(--btn-muted) [&_th]:py-2 [&_th]:font-normal">
          <tr>
            <th scope="col" className="ps-5 text-start">
              {say.item}
            </th>
            <th scope="col" className="px-3 text-end">
              {say.quantity}
            </th>
            <th scope="col" className="hidden px-3 text-end @md:table-cell">
              {say.price}
            </th>
            <th scope="col" className="ps-3 pe-5 text-end">
              {say.amount}
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ label, detail, price, quantity = 1 }, index) => (
            <tr key={index} className="border-t border-(--btn-line) align-baseline">
              <th scope="row" className="py-2.5 ps-5 text-start font-medium">
                {label}
                {detail && <span className="block text-[0.8125rem] font-normal text-(--btn-muted)">{detail}</span>}
              </th>
              <td className={cn("px-3 py-2.5 text-end", fact)}>{quantity}</td>
              <td className={cn("hidden px-3 py-2.5 text-end @md:table-cell", fact)}>{pay(price)}</td>
              <td className={cn("py-2.5 ps-3 pe-5 text-end", fact)}>{pay(price * quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end border-t border-(--btn-line) px-5 py-4">
        <dl className="m-0 grid w-full gap-1.5 @md:w-64">
          <div className="flex justify-between gap-4 text-(--btn-muted)">
            <dt>{say.subtotal}</dt>
            <dd className={cn("m-0", fact)}>{pay(subtotal)}</dd>
          </div>
          {rows.map(
            (row) =>
              tax?.(row, pay) || (
                <div key={row.label} className="flex justify-between gap-4 text-(--btn-muted)">
                  <dt>{row.label}</dt>
                  <dd className={cn("m-0", fact)}>{pay(row.value)}</dd>
                </div>
              ),
          )}
          <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-(--btn-line) pt-3 text-[0.9375rem] font-semibold">
            <dt>{say.total}</dt>
            <dd className="m-0 font-mono text-[0.95em] tracking-tight tabular-nums">{pay(total)}</dd>
          </div>
        </dl>
      </div>
      {note && (
        <p className="border-t border-(--btn-line) px-5 py-3.5 text-[0.8125rem] text-pretty text-(--btn-muted)">
          {note}
        </p>
      )}
      {foot}
    </article>
  );
}
