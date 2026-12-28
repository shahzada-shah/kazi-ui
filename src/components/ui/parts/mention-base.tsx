"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import { Field, join, typed, useText } from "./field-parts";
import type { FieldBaseProps } from "./field-props";
import { placeOf, SuggestList, suggestKeys, type Suggestion } from "./suggest";

export type Mention = { /** The sign it starts with. */ sign: string; label: string; value: string };

export type MentionBaseProps = Omit<ComponentProps<"textarea">, "value" | "defaultValue"> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** The words, when you keep them yourself. A mention is in them as `@Noor Haddad`. */
    value?: string;
    /** The words at the start. */
    defaultValue?: string;
    /** Called on every change, with the words and with who is mentioned in them. */
    onValueChange?: (value: string, mentions: Mention[]) => void;
    /** How many lines are shown at the start. */
    rows?: number;
    /** What the list says when nobody fits. */
    empty?: string;
  };

/** Where a mention is being written: the sign, where it stands, and what follows it. */
type Asking = { sign: string; start: number; query: string };

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
const fits = ({ label, value = "" }: Suggestion, query: string) =>
  [label, value].some(
    (words) =>
      plain(words)
        .split(/\s+/)
        .some((word) => word.startsWith(plain(query))) || plain(words).startsWith(plain(query)),
  );

/** The words, cut where the mentions are. The longest name wins, so "Noor" does not eat "Noor Haddad". */
function cut(text: string, known: readonly Mention[]) {
  const names = [...known].sort((one, other) => other.label.length - one.label.length);
  const pieces: { text: string; at: number; mention?: Mention }[] = [];
  let from = 0;
  for (let at = 0; at < text.length;) {
    const before = text[at - 1];
    const mention =
      before === undefined || /[\s([{"'“]/.test(before)
        ? names.find(
            ({ sign, label }) =>
              text.startsWith(sign + label, at) && !/[\p{L}\p{N}]/u.test(text[at + sign.length + label.length] ?? ""),
          )
        : undefined;
    if (!mention) {
      at++;
      continue;
    }
    if (at > from) pieces.push({ text: text.slice(from, at), at: from });
    const words = mention.sign + mention.label;
    pieces.push({ text: words, at, mention });
    from = at += words.length;
  }
  if (from < text.length) pieces.push({ text: text.slice(from), at: from });
  return pieces;
}

/** A field where a sign such as @ opens a list. The mentions are drawn behind the words, so it stays a plain text field. */
export function MentionBase({
  value,
  defaultValue,
  onValueChange,
  rows = 2,
  empty = "Nobody fits that",
  sets,
  busy = false,
  onAsk,
  label,
  hint,
  error,
  variant,
  size,
  errorMotion,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  ref,
  onChange,
  onKeyDown,
  onBlur,
  onSelect,
  ...props
}: MentionBaseProps & {
  /** What each sign offers. */
  sets: readonly { sign: string; items: readonly Suggestion[]; label: string }[];
  /** Whether the list is still on its way. */
  busy?: boolean;
  /** Hears what someone looks for. */
  onAsk?: (sign: string, query: string) => void;
}) {
  const own = useId();
  const field = id ?? own;
  const list = `${field}-list`;
  const area = useRef<HTMLTextAreaElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  const caret = useRef<number | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [at, setAt] = useState(0);
  const [said, setSaid] = useState("");
  // Who was picked stays known, also when a list that was fetched is gone.
  const [met, setMet] = useState<Mention[]>([]);
  const known = [
    ...met,
    ...sets.flatMap(({ sign, items }) =>
      items.map((item) => ({ sign, label: item.label, value: item.value ?? item.label })),
    ),
  ];
  const mentionsIn = (text: string, all = known) => cut(text, all).flatMap(({ mention }) => mention ?? []);
  const {
    text,
    onChange: follow,
    write,
  } = useText(area, {
    value,
    defaultValue,
    onChange,
    onValueChange: (next) => onValueChange?.(next, mentionsIn(next)),
  });
  const looks = { accent, theme, motion, corners };

  const set = asking && sets.find(({ sign }) => sign === asking.sign);
  const found = set && asking ? set.items.filter((item) => fits(item, asking.query)).slice(0, 8) : [];
  const open = Boolean(set) && !disabled && !props.readOnly;

  function look(element: HTMLTextAreaElement) {
    const { selectionStart, selectionEnd, value: now } = element;
    const before = now.slice(0, selectionStart);
    // The last sign that starts a word, with at most one space after it.
    const start = Math.max(...sets.map(({ sign }) => before.lastIndexOf(sign)));
    const sign = sets.find((each) => start >= 0 && before.startsWith(each.sign, start))?.sign;
    const query = sign ? before.slice(start + sign.length) : "";
    const ends =
      sign &&
      selectionStart === selectionEnd &&
      (start === 0 || /[\s([{"'“]/.test(before[start - 1])) &&
      !/\n|\s.*\s|^\s/.test(query) &&
      !mentionsIn(before.slice(start)).length;
    const next = ends ? { sign, start, query } : null;
    if (next?.start === asking?.start && next?.query === asking?.query && next?.sign === asking?.sign) return;
    setAsking(next);
    setAt(0);
    if (next) onAsk?.(next.sign, next.query);
  }
  const pick = (index: number) => {
    const item = found[index];
    if (!item || item.disabled || !asking || !area.current) return;
    const mention = { sign: asking.sign, label: item.label, value: item.value ?? item.label };
    if (!met.some((each) => each.sign === mention.sign && each.value === mention.value)) setMet([...met, mention]);
    const after = text.slice(asking.start + asking.sign.length + asking.query.length);
    const words = `${asking.sign}${item.label}${/^\s/.test(after) ? "" : " "}`;
    const end = asking.start + words.length + (/^\s/.test(after) ? 1 : 0);
    setAsking(null);
    setSaid(`${item.label} added`);
    write(text.slice(0, asking.start) + words + after);
    caret.current = end;
    area.current.setSelectionRange(end, end);
  };

  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (open && suggestKeys(event, { count: found.length, at, go: setAt, pick, close: () => setAsking(null) })) return;
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (event.key !== "Backspace" || selectionStart !== selectionEnd) return;
    // Backspace takes a whole mention at once.
    const whole = cut(text, known).find((piece) => piece.mention && piece.at + piece.text.length === selectionStart);
    if (!whole) return;
    event.preventDefault();
    caret.current = whole.at;
    setSaid(`${whole.mention!.label} removed`);
    write(text.slice(0, whole.at) + text.slice(selectionStart));
  }

  useLayoutEffect(() => {
    if (caret.current !== null) area.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const shape =
    "px-3 py-[calc((var(--btn)-1.5em-2px)/2)] leading-normal break-words whitespace-pre-wrap pointer-coarse:text-base";
  return (
    <Field
      id={field}
      text={text}
      tall
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, ...looks, className, style }}
    >
      <div className="relative">
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 text-transparent", shape)}>
          {cut(text, known).map((piece) => {
            if (piece.mention)
              return (
                <span
                  key={piece.at}
                  className="rounded-[min(0.25rem,var(--btn-corner))] bg-(--btn-on-soft) [box-decoration-break:clone]"
                >
                  {piece.text}
                </span>
              );
            const here =
              asking && asking.start >= piece.at && asking.start < piece.at + piece.text.length
                ? asking.start - piece.at
                : -1;
            return here < 0
              ? piece.text
              : [
                  piece.text.slice(0, here),
                  <span key="spot" ref={spot}>
                    {piece.text[here]}
                  </span>,
                  piece.text.slice(here + 1),
                ];
          })}
        </div>
        <textarea
          {...autofill(props.autoComplete)}
          {...props}
          ref={join(area, ref)}
          id={field}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-autocomplete="list"
          aria-controls={open ? list : undefined}
          aria-activedescendant={open && found[at] ? placeOf(list, at) : undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? `${field}-note` : props["aria-describedby"]}
          onChange={(event) => {
            follow(event);
            look(event.target);
          }}
          onSelect={(event) => {
            onSelect?.(event);
            look(event.currentTarget);
          }}
          onKeyDown={keys}
          onBlur={(event) => {
            onBlur?.(event);
            setAsking(null);
          }}
          className={cn(typed, "relative block field-sizing-content resize-none", shape)}
          style={{ minHeight: `calc(${rows * 1.5}em + var(--btn) - 1.5em - 2px)` }}
        />
      </div>
      {open && set && (
        <SuggestList
          id={list}
          label={set.label}
          items={found}
          at={at}
          onAt={setAt}
          onPick={pick}
          onClose={() => setAsking(null)}
          from={() => spot.current?.getBoundingClientRect()}
          empty={empty}
          busy={busy}
          looks={looks}
        />
      )}
      <span role="status" className="sr-only">
        {open ? (busy ? "Loading" : `${found.length} found`) : said}
      </span>
    </Field>
  );
}
