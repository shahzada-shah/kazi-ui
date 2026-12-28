"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { line, useStill } from "./button-parts";
import { dress } from "./dress";
import { popupShape, usePopup } from "./popup";

export type ArticleAuthor = {
  name: string;
  /** The address of a picture. */
  src?: string;
  /** A page about them. */
  href?: string;
};
export type DateWords = {
  /** The language of the dates. */
  locale?: string;
  /** The time zone of the dates. */
  timeZone?: string;
};

/** Writes a day. It is the same on the server and in the browser, since the time zone is set. */
export function writeDay(
  date: string,
  { locale = "en-US", timeZone = "UTC" }: DateWords,
  parts: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" },
) {
  const day = new Date(date);
  return Number.isNaN(day.getTime()) ? date : new Intl.DateTimeFormat(locale, { ...parts, timeZone }).format(day);
}

/** A link where there is an address, and only the words where there is none. */
export const MaybeLink = ({ href, className, children }: { href?: string; className?: string; children: ReactNode }) =>
  href ? (
    <a
      href={href}
      className={cn(
        "rounded-[2px] text-inherit no-underline decoration-(--btn-faint) underline-offset-4 hover:underline",
        line,
        className,
      )}
    >
      {children}
    </a>
  ) : (
    <span className={className}>{children}</span>
  );

/** Who wrote it, when, and how long it takes. */
export function Byline({
  authors = [],
  date,
  updated,
  minutes,
  size = 32,
  short = false,
  looks,
  className,
  locale,
  timeZone,
}: DateWords & {
  authors?: readonly ArticleAuthor[];
  date?: string;
  updated?: string;
  minutes?: number;
  size?: number;
  /** On one line, without pictures. */
  short?: boolean;
  looks: Look;
  className?: string;
}) {
  const facts = [
    date && (
      <time key="date" dateTime={date}>
        {writeDay(date, { locale, timeZone }, { year: "numeric", month: short ? "short" : "long", day: "numeric" })}
      </time>
    ),
    updated && (
      <span key="updated">
        Updated <time dateTime={updated}>{writeDay(updated, { locale, timeZone })}</time>
      </span>
    ),
    minutes !== undefined && <span key="minutes">{Math.max(1, Math.round(minutes))} min read</span>,
  ].filter(Boolean);
  const names = authors.map((author, index) => (
    <span key={author.name}>
      {index > 0 && (index === authors.length - 1 ? " and " : ", ")}
      <MaybeLink href={author.href}>{author.name}</MaybeLink>
    </span>
  ));
  if (!facts.length && !names.length) return null;
  const row = "flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.8125rem] text-(--btn-muted)";
  if (short)
    return (
      <p className={cn(row, className)}>
        {names.length > 0 && <span>{names}</span>}
        {facts}
      </p>
    );
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {authors.length > 0 && (
        <span aria-hidden className="flex shrink-0">
          {authors.slice(0, 3).map(({ name, src }, index) => (
            <Avatar
              key={name}
              {...looks}
              name={name}
              src={src}
              size={size}
              className={index ? "-ms-1.5 outline-2 outline-(--btn-panel)" : undefined}
            />
          ))}
        </span>
      )}
      <div className="grid min-w-0 gap-0.5 text-start">
        {names.length > 0 && <p className="text-sm font-medium">{names}</p>}
        {facts.length > 0 && <p className={row}>{facts}</p>}
      </div>
    </div>
  );
}

/** Words in a text that open a small note beside them. All of it may stand in a paragraph. */
export function Aside({
  words,
  note,
  label,
  looks,
  className,
  id,
}: {
  words: ReactNode;
  note: ReactNode;
  /** What the note is, for screen readers. */
  label: string;
  looks: Look;
  className?: string;
  id?: string;
}) {
  const own = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const still = useStill(looks.motion);
  usePopup(anchor, panel, { open, onClose: () => setOpen(false), align: "center", prefer: "top", gap: 8 });
  return (
    <>
      <button
        ref={anchor}
        id={id}
        type="button"
        aria-expanded={open}
        aria-controls={own}
        onClick={() => setOpen(!open)}
        className={cn("cursor-pointer", line, className)}
      >
        {words}
      </button>
      <span
        ref={panel}
        id={own}
        popover="manual"
        role="note"
        aria-label={label}
        {...dress(
          looks,
          popupShape(still),
          "w-max max-w-[min(20rem,calc(100vw-1rem))] px-4 py-3 text-[0.8125rem] leading-relaxed font-normal tracking-normal text-pretty whitespace-normal",
        )}
      >
        {/* It is only there while it is open, so a page is not read twice. */}
        {open && note}
      </span>
    </>
  );
}
