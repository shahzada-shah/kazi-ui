"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { Popover } from "../popover";
import { fact, lineInside } from "./button-parts";
import { Field, fieldButton, join, typed } from "./field-parts";
import type { FieldBaseProps } from "./field-props";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, FilterIcon, SearchIcon } from "./signs";
import { popupRow } from "./popup";
import { placeOf, SuggestList, suggestKeys, type Suggestion } from "./suggest";

export type SearchFacet = {
  /** The word before the colon, such as `status`. */
  key: string;
  /** What it is called in the panel. Left out, it is the word. */
  label?: string;
  /** What it can be. Left out, anything can be typed. */
  options?: readonly string[];
  icon?: ReactNode;
};
export type SearchToken = { key: string; value: string };
export type PowerSearchValue<Token extends SearchToken = SearchToken> = { tokens: readonly Token[]; text: string };

export type FacetBaseProps<Token extends SearchToken = SearchToken> = Omit<
  ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue"
> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** What people can filter by. */
    facets?: readonly SearchFacet[];
    /** The filters and the free words, when you keep them yourself. */
    value?: PowerSearchValue<Token>;
    /** What is in it at the start. */
    defaultValue?: PowerSearchValue<Token>;
    /** Called on every change. */
    onValueChange?: (value: PowerSearchValue<Token>) => void;
    /** Runs on Enter, with everything in it. */
    onSearch?: (value: PowerSearchValue<Token>) => void;
    /** Leaves out the button that builds a filter by choosing. */
    hideBuilder?: boolean;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  filters: "Filters",
  add: "Add a filter",
  back: "Other filters",
  is: "Is",
  apply: "Add",
  clear: "Clear everything",
};
const EMPTY = { tokens: [], text: "" };
const NONE: readonly SearchFacet[] = [];
const quote = (value: string) => (/\s/.test(value) ? `"${value}"` : value);

/** Splits `status:open "north pier"` into what is a filter and what is not. */
function parse(text: string, facets: readonly SearchFacet[]) {
  const tokens: SearchToken[] = [];
  const rest = text.replace(
    /(\S+?):(?:"([^"]+)"|(\S+))(?=\s|$)/g,
    (all, key: string, quoted?: string, bare?: string) => {
      const facet = facets.find((each) => each.key.toLowerCase() === key.toLowerCase());
      const value = quoted ?? bare ?? "";
      const known = facet?.options?.find((option) => option.toLowerCase() === value.toLowerCase());
      if (!facet || (facet.options && !known)) return all;
      tokens.push({ key: facet.key, value: known ?? value });
      return "";
    },
  );
  return { tokens, rest: tokens.length ? rest.replace(/\s+/g, " ").trimStart() : text };
}

/** Builds a filter by choosing: what it is about, and then what that should be. */
function Builder({
  facet,
  facets,
  words: say,
  looks,
  onFacet,
  onDone,
}: {
  facet?: SearchFacet;
  facets: readonly SearchFacet[];
  words: typeof words;
  looks: Look;
  onFacet: (key: string | null) => void;
  onDone: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The next step takes the focus, so the keyboard stays in the panel.
    if (facet) box.current?.querySelector<HTMLElement>("[data-first]")?.focus();
  }, [facet]);
  const row = cn(popupRow, "cursor-pointer");
  return (
    <div
      ref={box}
      onKeyDown={(event) => (event.target as HTMLElement).matches("[data-item]") && rove(event)}
      className="-mx-2.5 -mb-2.5 mt-2 text-sm"
    >
      {facet && (
        <button type="button" data-item="back" onClick={() => onFacet(null)} className={cn(row, "text-(--btn-muted)")}>
          <ChevronLeftIcon />
          <span className="sr-only">{say.back}, </span>
          {facet.label ?? facet.key}
        </button>
      )}
      {!facet &&
        facets.map(({ key, label, icon }) => (
          <button key={key} type="button" data-item={key} onClick={() => onFacet(key)} className={row}>
            {icon && (
              <span aria-hidden className="flex text-(--btn-muted)">
                {icon}
              </span>
            )}
            <span className="flex-1 truncate">{label ?? key}</span>
            <ChevronRightIcon aria-hidden className="text-(--btn-muted)" />
          </button>
        ))}
      {facet?.options?.map((option, index) => (
        <button
          key={option}
          type="button"
          data-item={option}
          data-first={index ? undefined : ""}
          onClick={() => onDone(option)}
          className={row}
        >
          <span className="truncate">{option}</span>
        </button>
      ))}
      {facet && !facet.options && (
        <form
          className="flex gap-2 p-2.5 pt-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            if (value.trim()) onDone(value.trim());
          }}
        >
          <input
            {...autofill()}
            data-first=""
            aria-label={`${facet.label ?? facet.key}, ${say.is.toLowerCase()}`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className={cn(
              typed,
              "h-8 flex-1 rounded-[min(0.6875rem,var(--btn-corner))] border! border-(--btn-line)! bg-(--btn-well) px-3 focus:border-(--btn-live)!",
            )}
          />
          <Button {...looks} size="small" type="submit" disabled={!value.trim()}>
            {say.apply}
          </Button>
        </form>
      )}
    </div>
  );
}

/** A search field that turns `status:open` into a filter that can be changed. */
export function FacetBase<Token extends SearchToken>({
  facets = NONE,
  value,
  defaultValue,
  onValueChange,
  onSearch,
  hideBuilder = false,
  labels,
  label,
  hint,
  error,
  variant,
  size = "medium",
  errorMotion,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  placeholder = "Search, or type a filter",
  ref,
  onKeyDown,
  onFocus,
  onBlur,
  between,
  under,
  ...props
}: FacetBaseProps<Token> & {
  /** Stands between two filters. */
  between?: (index: number, tokens: readonly Token[], change: (tokens: readonly Token[]) => void) => ReactNode;
  /** Stands under the field. */
  under?: (value: PowerSearchValue<Token>, change: (value: PowerSearchValue<Token>) => void) => ReactNode;
}) {
  const own = useId();
  const field = id ?? own;
  const list = `${field}-list`;
  const say = { ...words, ...labels };
  const input = useRef<HTMLInputElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [now, setNow] = useKept<PowerSearchValue<Token>>(
    value,
    defaultValue ?? (EMPTY as PowerSearchValue<Token>),
    onValueChange,
  );
  const [inside, setInside] = useState(false);
  const [closed, setClosed] = useState(false);
  const [at, setAt] = useState(-1);
  const [said, setSaid] = useState("");
  const [building, setBuilding] = useState<string | null>(null);
  const looks = { accent, theme, motion, corners };
  const { tokens, text } = now;

  // What is being typed: the last word, and the facet it already names.
  const last = /(\S*)$/.exec(text)?.[1] ?? "";
  const colon = last.indexOf(":");
  const facet =
    colon > 0 ? facets.find(({ key }) => key.toLowerCase() === last.slice(0, colon).toLowerCase()) : undefined;
  const typedValue = last
    .slice(colon + 1)
    .replace(/^"/, "")
    .toLowerCase();
  const offers: Suggestion[] = facet
    ? (facet.options ?? [])
        .filter((option) => option.toLowerCase().includes(typedValue))
        .slice(0, 8)
        .map((option) => ({ label: option }))
    : facets
        .filter(
          ({ key, label: name = "" }) =>
            !last ||
            key.toLowerCase().startsWith(last.toLowerCase()) ||
            name.toLowerCase().startsWith(last.toLowerCase()),
        )
        .slice(0, 8)
        .map(({ key, label: name, icon }) => ({ label: `${key}:`, value: key, hint: name, icon }));
  const open = inside && !closed && offers.length > 0 && !disabled;

  const add = (more: readonly SearchToken[], rest: string) => {
    setNow({ tokens: [...tokens, ...(more as Token[])], text: rest });
    if (more.length) setSaid(`${more.map((token) => `${token.key} ${token.value}`).join(", ")} added`);
  };
  const type = (next: string) => {
    setClosed(false);
    setAt(-1);
    // A space or a finished quote ends a filter.
    const { tokens: more, rest } = /[\s"]$/.test(next) ? parse(next, facets) : { tokens: [], rest: next };
    add(more, rest);
  };
  const pick = (index: number) => {
    const offer = offers[index];
    if (!offer) return;
    const before = text.slice(0, text.length - last.length);
    setAt(-1);
    if (facet) add([{ key: facet.key, value: offer.label }], before);
    else setNow({ tokens, text: `${before}${offer.label}` });
  };
  const remove = (index: number, back = true) => {
    setSaid(`${tokens[index].key} ${tokens[index].value} removed`);
    setNow({ tokens: tokens.filter((_, each) => each !== index), text });
    if (back) input.current?.focus();
  };
  /** Puts a filter back into words, to change it. */
  const edit = (index: number) => {
    const { key, value: was } = tokens[index];
    setNow({
      tokens: tokens.filter((_, each) => each !== index),
      text: `${text.trim() ? `${text.trimEnd()} ` : ""}${key}:${quote(was)}`,
    });
    setClosed(false);
    input.current?.focus();
  };
  const lastToken = () => row.current?.querySelectorAll<HTMLElement>("[data-item]").item(tokens.length - 1);

  function keys(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (
      open &&
      !(event.key === "Enter" && at < 0) &&
      suggestKeys(event, { count: offers.length, at, go: setAt, pick, close: () => setClosed(true) })
    )
      return;
    const { selectionStart, selectionEnd } = event.currentTarget;
    const first = selectionStart === 0 && selectionEnd === 0;
    if (event.key === "Enter") {
      event.preventDefault();
      const { tokens: more, rest } = parse(text, facets);
      if (more.length) add(more, rest);
      setClosed(true);
      onSearch?.({ tokens: [...tokens, ...(more as Token[])], text: rest.trim() });
    } else if (event.key === "Backspace" && first && tokens.length) remove(tokens.length - 1);
    else if (event.key === "ArrowLeft" && first && tokens.length) {
      event.preventDefault();
      lastToken()?.focus();
    } else if (event.key === "ArrowDown" && closed) setClosed(false);
  }
  function tokenKeys(event: KeyboardEvent<HTMLElement>, index: number) {
    if (event.key === "ArrowRight" && index === tokens.length - 1) {
      event.preventDefault();
      input.current?.focus();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      remove(index);
    }
  }

  const chosen = facets.find(({ key }) => key === building);
  return (
    <>
      <Field
        id={field}
        text={text}
        tall
        off={disabled}
        given={{ label, hint, error, variant, size, errorMotion, ...looks, className, style }}
      >
        <div className="flex min-h-[calc(var(--btn)-2px)] items-start gap-1 ps-3 pe-1">
          <SearchIcon aria-hidden size="1.15em" className="mt-[calc((var(--btn)-2px-1.15em)/2)] text-(--btn-muted)" />
          <ul
            ref={row}
            aria-label={say.filters}
            onKeyDown={(event) =>
              (event.target as HTMLElement).matches("[data-item]") && !event.defaultPrevented && rove(event)
            }
            className="m-0 flex min-w-0 flex-1 list-none flex-wrap items-center gap-1 p-1"
          >
            {tokens.map((token, index) => (
              <li key={`${token.key}:${token.value}:${index}`} className="flex max-w-full items-center gap-1">
                {index > 0 && between?.(index, tokens, (next) => setNow({ tokens: next, text }))}
                <span
                  className={cn(
                    "inline-flex h-[calc(var(--btn)-0.625rem)] min-w-0 items-center rounded-[min(0.4375rem,var(--btn-corner))] bg-(--btn-soft-hover)",
                    fact,
                    "text-[0.88em]",
                  )}
                >
                  <button
                    type="button"
                    data-item={index}
                    disabled={disabled}
                    aria-label={`Change ${token.key}, ${token.value}`}
                    onClick={() => edit(index)}
                    onKeyDown={(event) => tokenKeys(event, index)}
                    className={cn("flex h-full min-w-0 cursor-pointer items-center rounded-[inherit] ps-2", lineInside)}
                  >
                    <span className="text-(--btn-muted)">{token.key}:</span>
                    <span className="truncate">{token.value}</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled}
                    aria-label={`Remove ${token.key}, ${token.value}`}
                    onClick={() => remove(index)}
                    className={cn(
                      "grid h-full w-6 shrink-0 cursor-pointer place-items-center rounded-[inherit] text-(--btn-muted) hover:text-(--btn-tone)",
                      lineInside,
                    )}
                  >
                    <CloseIcon aria-hidden size="0.75rem" />
                  </button>
                </span>
              </li>
            ))}
            <li className={cn("flex-1 px-1", tokens.length ? "min-w-14" : "min-w-32")}>
              <input
                {...autofill(props.autoComplete)}
                spellCheck={false}
                {...props}
                ref={join(input, ref)}
                id={field}
                type="text"
                role="combobox"
                aria-label={label ? undefined : (props["aria-label"] ?? "Search")}
                aria-expanded={open}
                aria-autocomplete="list"
                aria-controls={open ? list : undefined}
                aria-activedescendant={open && at >= 0 ? placeOf(list, at) : undefined}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error || hint ? `${field}-note` : undefined}
                value={text}
                disabled={disabled}
                placeholder={tokens.length ? "" : placeholder}
                onChange={(event) => type(event.target.value)}
                onKeyDown={keys}
                onFocus={(event) => {
                  onFocus?.(event);
                  setInside(true);
                  setClosed(false);
                }}
                onBlur={(event) => {
                  onBlur?.(event);
                  setInside(false);
                  setAt(-1);
                }}
                className={cn(typed, "h-[calc(var(--btn)-0.625rem)]")}
              />
            </li>
          </ul>
          <span className="flex h-[calc(var(--btn)-2px)] items-center gap-2.5 pe-2.5">
            {(tokens.length > 0 || text) && !disabled && (
              <button
                type="button"
                aria-label={say.clear}
                onClick={() => {
                  setNow(EMPTY as PowerSearchValue<Token>);
                  setSaid("Empty");
                  input.current?.focus();
                }}
                className={fieldButton}
              >
                <CloseIcon size={14} />
              </button>
            )}
            {!hideBuilder && facets.length > 0 && (
              <Popover
                {...looks}
                align="end"
                title={say.add}
                className="w-64"
                content={(close) => (
                  <Builder
                    key={chosen?.key ?? ""}
                    facet={chosen}
                    facets={facets}
                    words={say}
                    looks={looks}
                    onFacet={setBuilding}
                    onDone={(value) => {
                      add([{ key: chosen!.key, value }], text);
                      setBuilding(null);
                      close();
                    }}
                  />
                )}
              >
                <button type="button" disabled={disabled} aria-label={say.add} className={cn(fieldButton, "mx-0")}>
                  <FilterIcon size={16} />
                </button>
              </Popover>
            )}
          </span>
        </div>
        {open && (
          <SuggestList
            id={list}
            label={say.filters}
            items={offers}
            at={at}
            onAt={setAt}
            onPick={pick}
            onClose={() => setClosed(true)}
            from={() => input.current?.getBoundingClientRect()}
            looks={looks}
          />
        )}
        <span role="status" className="sr-only">
          {said}
        </span>
      </Field>
      {under?.(now, setNow)}
    </>
  );
}
