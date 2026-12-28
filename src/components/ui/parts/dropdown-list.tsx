"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  useAutocomplete,
  useListBox,
  useMenu,
  useMenuItem,
  useOption,
  type AriaListBoxOptions,
  type AriaMenuOptions,
  type AutocompleteAria,
} from "react-aria";
import { Item, useListState, type ListState, type TreeState } from "react-stately";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import { isReachable, type DropdownMode, type Row, type Section } from "../dropdown-items";
import { Box, Icon, iconBox, Matched, Tick, type Check } from "./dropdown-parts";

export type ListWords = {
  search: string;
  clear: string;
  all: string;
  loading: string;
  empty: string;
  noMatches: string;
  failed: string;
  retry: string;
  picked: (count: number) => string;
};

export type DropdownListProps = {
  name: string;
  words: ListWords;
  mode: DropdownMode;
  sections: Section[];
  /** The row that adds what was typed, if it can be added. */
  creating?: Row;
  picked: string[];
  max?: number;
  onChoose: (row: Row) => void;
  /** Runs when many change at once, as with select all. */
  onChooseMany: (values: string[]) => void;
  /** Every option that can be picked, for select all. */
  pickable: Row[];
  /** What was typed. */
  query: string;
  onQuery: (typed: string) => void;
  /** The text box that drives the list. `auto` is there when it sits somewhere else. Left out, it is drawn on top. */
  search?: { input: RefObject<HTMLInputElement | null>; auto?: AutocompleteAria<object> };
  /** Which row has the focus when it comes up. */
  start?: "first" | "last" | "none";
  plain: boolean;
  /** Keeps its height while items are fetched. */
  steady: boolean;
  waiting: boolean;
  failed: boolean;
  onRetry: () => void;
  asking: string | null;
  onAsk: (key: string | null) => void;
  check: Check;
  /** Whether all of them change at once, so the checks run down the list. */
  together: boolean;
  onTogether: () => void;
  still: boolean;
  header?: ReactNode;
  /** Between the search box and the list. */
  above?: ReactNode;
  /** Changes when the list shows something else entirely. */
  page?: string;
  /** What the list is scrolled in. */
  view: RefObject<HTMLDivElement | null>;
  /** The rows, inside the view. */
  content?: RefObject<HTMLDivElement | null>;
  /** Drawn over the list, such as a page on its way out. */
  over?: (draw: (sections: Section[]) => ReactNode) => ReactNode;
  /** At the end of a row, in place of a check. */
  rowEnd?: (row: Row) => ReactNode;
  /** Asked first about every key. True means it was dealt with. */
  onKey?: (event: KeyboardEvent, row: Row | undefined) => boolean;
  /** The row to focus when the page changes. Taken once. */
  landing?: RefObject<string | null>;
  /** The row that has the focus, for whoever sits outside the list. */
  current?: RefObject<Row | undefined>;
};

type State = ListState<object>;

/** The inside of a dropdown: a search box, the options, and how many are picked. React Aria handles the keys, the focus and what a screen reader hears. */
export function DropdownList(props: DropdownListProps) {
  const {
    name,
    words,
    mode,
    sections,
    creating,
    picked,
    max,
    onChoose,
    onChooseMany,
    pickable,
    query,
    search,
    start,
    plain,
    waiting,
    failed,
    asking,
    onAsk,
    still,
    view: viewRef,
    onKey,
    current: currentRef,
  } = props;
  const actions = mode === "actions";
  const several = mode === "multiple";
  const rows = [...sections.flatMap(({ rows }) => rows), ...(creating ? [creating] : [])];
  const full = max !== undefined && picked.length >= max;
  const byKey = (key: unknown) => rows.find((row) => row.key === key);

  // A text box on top comes and goes with the list, and so does what drives it.
  const [spoken, setSpoken] = useState<string | null>(null);
  const unused = useRef<HTMLInputElement>(null);
  const inputRef = search?.input ?? unused;
  const own = useAutocomplete<object>(
    { inputRef, collectionRef: viewRef },
    { inputValue: query, setInputValue: props.onQuery, focusedNodeId: spoken, setFocusedNodeId: setSpoken },
  );
  const boxed = search && !search.auto ? own : undefined;
  const auto = search?.auto ?? boxed;

  /* ---------- State ---------- */

  const latest = useRef(onChoose);
  const now = useRef(rows);
  useLayoutEffect(() => {
    latest.current = onChoose;
    now.current = rows;
  });
  const open = (key: string) => {
    const row = now.current.find((row) => row.key === key);
    if (row) latest.current(row);
  };

  // The same rows keep the same collection, so nothing starts over while someone moves through it.
  const signature = JSON.stringify(rows.map(({ key, item }) => [key, item.label, item.href, item.disabled]));
  const children = useMemo(
    () =>
      (JSON.parse(signature) as [string, string, string | undefined, boolean | string | undefined][]).map(
        ([key, label, href, disabled]) => {
          const link = href && !disabled ? { href, ...(!actions && { onAction: () => open(key) }) } : {};
          return (
            <Item key={key} textValue={label} {...link}>
              {label}
            </Item>
          );
        },
      ),
    // `open` only reads what is latest.
    [signature, actions],
  );
  const chosen = actions ? [] : rows.filter((row) => !row.create && picked.includes(row.value)).map(({ key }) => key);
  const state = useListState<object>({
    children,
    selectionMode: actions ? "none" : several ? "multiple" : "single",
    selectedKeys: chosen,
    disabledKeys: rows.filter((row) => !isReachable(row)).map(({ key }) => key),
    disallowEmptySelection: !several,
    allowDuplicateSelectionEvents: true,
    onSelectionChange(keys) {
      if (keys === "all") return pickAll();
      const after = rows.filter(({ key }) => keys.has(key));
      if (!several) return after[0] && onChoose(after[0]);
      const changed = rows.filter(({ key }) => keys.has(key) !== chosen.includes(key));
      if (changed.length === 1) return onChoose(changed[0]);
      const hidden = picked.filter((value) => !rows.some((row) => row.value === value));
      onChooseMany([
        ...hidden,
        ...after.filter(({ create, item }) => !create && !item.disabled).map(({ value }) => value),
      ]);
    },
  });
  const { selectionManager: focus } = state;
  const lit = focus.isFocused ? byKey(focus.focusedKey) : undefined;

  function pickAll() {
    onChooseMany(pickable.map(({ value }) => value));
  }

  // Moving on takes back a question.
  useEffect(() => {
    if (currentRef) currentRef.current = lit;
    if (asking && lit && lit.key !== asking) onAsk(null);
  });

  // On another page, the focus goes to the row it names, or to the list itself.
  const { page: shownPage, landing } = props;
  const lastPage = useRef(shownPage);
  useEffect(() => {
    if (lastPage.current === shownPage) return;
    lastPage.current = shownPage;
    focus.setFocused(true);
    focus.setFocusedKey(landing?.current ?? null);
    // Once for each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownPage]);

  /* ---------- The highlight, which glides from row to row ---------- */

  const marker = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const page = props.content ?? inner;
  const rowAt = (key: string) => page.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"]`);

  useLayoutEffect(() => {
    const [box, mark] = [viewRef.current, marker.current];
    if (!box || !mark) return;
    const row = lit ? rowAt(lit.key) : null;
    if (!row) {
      mark.style.opacity = "0";
      return;
    }
    // It starts where it is needed, and only travels from one row to the next.
    const appears = mark.style.opacity !== "1";
    if (appears) mark.style.transition = "none";
    mark.style.translate = `0 ${row.offsetTop}px`;
    mark.style.height = `${row.offsetHeight}px`;
    if (appears) {
      void mark.offsetHeight;
      mark.style.transition = "";
    }
    mark.style.opacity = "1";
  });

  // More above or below shows as a soft edge.
  const soften = () => {
    const box = viewRef.current;
    if (!box) return;
    box.style.setProperty("--above", box.scrollTop > 2 ? "1.5rem" : "0px");
    box.style.setProperty("--below", box.scrollHeight - box.clientHeight - box.scrollTop > 2 ? "1.5rem" : "0px");
  };
  useLayoutEffect(soften);

  // What is picked is in sight when it comes up.
  useLayoutEffect(() => {
    const box = viewRef.current;
    const row = box?.querySelector<HTMLElement>("[data-picked]");
    if (!plain && box && row && row.offsetTop + row.offsetHeight > box.clientHeight)
      box.scrollTop = row.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
  }, [viewRef, plain]);

  /* ---------- Drawing ---------- */

  const wait = (row: Row) =>
    props.together
      ? Math.min(
          rows.findIndex(({ key }) => key === row.key),
          10,
        ) *
        props.check.time *
        0.09
      : 0;
  const face = (row: Row) => {
    const { item } = row;
    const on = !actions && picked.includes(row.value);
    return {
      row,
      on,
      off: Boolean(item.disabled) || (several && full && !on && !row.create),
      sure: asking === row.key,
      several,
      actions,
      check: props.check,
      wait: wait(row),
      end: props.rowEnd?.(row),
    };
  };
  const draw = (sections: Section[], live: boolean) =>
    sections.map(({ heading, rows }, index) => (
      <div
        key={`${heading ?? ""}${index}`}
        role={heading ? "group" : "presentation"}
        aria-label={(live && heading) || undefined}
        className={cn(index > 0 && (heading ? "mt-1.5" : "mt-[5px] border-t border-(--drop-line) pt-[5px]"))}
      >
        {heading && (
          <p aria-hidden className="px-2.5 pt-2 pb-1.5 text-xs text-(--drop-muted)">
            {heading}
          </p>
        )}
        {rows.map((row) => drawRow(row, live))}
      </div>
    ));
  const drawRow = (row: Row, live: boolean) => {
    // A row can be on its way out of the collection for a moment.
    if (!live || !state.collection.getItem(row.key)) return <Face key={row.key} {...face(row)} />;
    return actions ? (
      <ActionRow key={row.key} state={state} {...face(row)} onChoose={onChoose} />
    ) : (
      <OptionRow key={row.key} state={state} {...face(row)} />
    );
  };

  /** Something is said in place of the options. */
  const noted = failed || rows.length === 0;
  const List = actions ? MenuFrame : ListFrame;

  return (
    <div
      className="contents"
      onKeyDownCapture={(event) => {
        if (event.nativeEvent.isComposing) return;
        let done = true;
        if (event.key === "Escape" && asking) onAsk(null);
        else done = Boolean(onKey?.(event, lit));
        if (!done) return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {props.header && <div className="border-b border-(--drop-line) px-3.5 py-3">{props.header}</div>}
      {boxed && (
        <div className="flex h-[calc(var(--row)+0.375rem)] shrink-0 items-center gap-2.5 border-b border-(--drop-line) px-[calc(0.625rem+5px)]">
          <Icon
            className="size-4 shrink-0 text-(--drop-muted)"
            d="M7.25 11.75a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10.5 10.5l3 3"
          />
          <SearchBox auto={boxed} input={inputRef} menu={actions} words={words} view={viewRef} query={query} />
          <span
            aria-hidden
            className={cn(
              "size-3.5 shrink-0 rounded-full border-[1.5px] border-(--drop-line-strong) border-t-(--drop-muted) opacity-0 transition-opacity duration-200",
              waiting && "animate-spin opacity-100 delay-150",
            )}
          />
        </div>
      )}
      {props.above}
      <div className="relative flex min-h-0 flex-col">
        <List
          state={state}
          view={viewRef}
          auto={auto}
          name={name}
          busy={waiting}
          autoFocus={auto || plain || !start ? false : start === "none" ? true : start}
          onScroll={soften}
          // The highlight goes with the mouse. Beside a text box it stays, since Enter still picks it.
          onLeave={() => !asking && !auto && focus.setFocusedKey(null)}
          className={cn(
            "relative min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain p-[5px] outline-none [scrollbar-width:thin]",
            "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)]",
            props.steady && "h-[calc(var(--row)*6+10px)]",
            !plain && "max-h-80",
            noted && "min-h-[calc(6rem+10px)]",
          )}
        >
          <span
            ref={marker}
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-[5px] top-0 rounded-(--drop-corner-row) bg-(--drop-hover) opacity-0",
              !still && "transition-[translate,height,opacity] duration-130 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
          />
          {/* Placed by the list itself, so the highlight can be too. */}
          <div
            key={props.page}
            ref={page}
            role="presentation"
            className={cn("transition-opacity duration-150", waiting && rows.length > 0 && "opacity-50")}
          >
            {draw(sections, true)}
            {creating && (
              <div
                role="presentation"
                className={cn(sections.length > 0 && "mt-[5px] border-t border-(--drop-line) pt-[5px]")}
              >
                {drawRow(creating, true)}
              </div>
            )}
          </div>
          {props.over?.((sections) => draw(sections, false))}
        </List>
        {noted && <Notice {...props} />}
      </div>
      {several && (
        <div className="flex h-[calc(var(--row)+0.375rem)] shrink-0 items-center justify-between gap-3 border-t border-(--drop-line) ps-[calc(0.625rem+5px)] pe-[5px] text-[0.8125rem] text-(--drop-muted)">
          <span aria-live="polite" className="tabular-nums">
            {max === undefined ? words.picked(picked.length) : `${words.picked(picked.length)} / ${max}`}
          </span>
          <button
            type="button"
            disabled={!picked.length && (props.steady || max !== undefined)}
            onClick={() => {
              props.onTogether();
              if (picked.length) onChooseMany([]);
              else pickAll();
            }}
            className="h-7 rounded-(--drop-corner-row) px-2.5 font-medium outline-none hover:bg-(--drop-hover) hover:text-(--drop-text) focus-visible:outline-1 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-(--drop-muted) disabled:invisible"
          >
            {picked.length ? words.clear : words.all}
          </button>
        </div>
      )}
    </div>
  );
}

/** What stands in for the options while they load, when they fail and when there are none. It is not an option, so it lies over the list and not in it. */
function Notice({ waiting, failed, words, query, onRetry, search }: DropdownListProps) {
  if (waiting) {
    return (
      <div role="status" aria-label={words.loading} className="absolute inset-0 p-[5px]">
        {[58, 42, 66, 36, 50].map((width) => (
          <div key={width} className="flex h-(--row) items-center gap-2.5 px-2.5">
            <span
              className="h-2.5 rounded-full bg-(--drop-hover) motion-safe:animate-pulse"
              style={{ width: `${width}%` }}
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div role="status" className="absolute inset-0 grid">
      <div className="grid content-center justify-items-center gap-2.5 px-4 py-5 text-center text-(--drop-muted)">
        {failed ? words.failed : query.trim() ? words.noMatches : words.empty}
        {failed && (
          <button
            type="button"
            onClick={() => {
              onRetry();
              search?.input.current?.focus({ preventScroll: true });
            }}
            className="h-7.5 rounded-(--drop-corner) border border-(--drop-line-strong) px-3 text-[0.8125rem] font-medium text-(--drop-text) outline-none hover:border-(--drop-muted) focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-(--drop-muted)"
          >
            {words.retry}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- The text box and the list around the rows ---------- */

type Auto = AutocompleteAria<object>;

/** What a text box that drives a list needs, as plain attributes. */
export function boxProps(auto: Auto, menu: boolean) {
  const { onChange, ...rest } = auto.inputProps as Record<string, unknown> & { onChange: (value: string) => void };
  return {
    ...(rest as ComponentProps<"input">),
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
    spellCheck: false,
    type: "text",
    role: "combobox",
    "aria-haspopup": menu ? ("menu" as const) : ("listbox" as const),
  };
}

function SearchBox({
  auto,
  input,
  menu,
  words,
  view: viewRef,
  query,
}: {
  auto: Auto;
  input: RefObject<HTMLInputElement | null>;
  menu: boolean;
  words: ListWords;
  view: RefObject<HTMLDivElement | null>;
  query: string;
}) {
  const box = boxProps(auto, menu);
  return (
    <input
      {...autofill()}
      {...box}
      role="combobox"
      aria-controls={box["aria-controls"]}
      ref={input}
      aria-expanded
      aria-label={words.search}
      placeholder={words.search}
      onChange={(event) => {
        const list = viewRef.current;
        // The panel keeps its size while the list in it gets shorter.
        if (list && !query) list.style.height = `${list.offsetHeight}px`;
        if (list && !event.target.value) list.style.height = "";
        if (list) list.scrollTop = 0;
        box.onChange(event);
      }}
      className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-(--drop-muted) pointer-coarse:text-base"
    />
  );
}

type FrameProps = {
  state: State;
  view: RefObject<HTMLDivElement | null>;
  auto?: Auto;
  name: string;
  busy: boolean;
  autoFocus: boolean | "first" | "last";
  onScroll: () => void;
  onLeave: () => void;
  className: string;
  children: ReactNode;
};

function ListFrame({ state, view, auto, name, autoFocus, ...rest }: FrameProps) {
  const options = {
    ...auto?.collectionProps,
    "aria-label": name,
    ...(!auto && { autoFocus }),
    shouldFocusWrap: true,
    shouldFocusOnHover: true,
    shouldSelectOnPressUp: true,
    escapeKeyBehavior: "none",
  } as AriaListBoxOptions<object>;
  const { listBoxProps } = useListBox(options, state, view);
  return <Frame attributes={listBoxProps} view={auto?.collectionRef ?? view} {...rest} />;
}

function MenuFrame({ state, view, auto, name, autoFocus, ...rest }: FrameProps) {
  const options = {
    ...auto?.collectionProps,
    "aria-label": name,
    ...(!auto && { autoFocus }),
    shouldFocusWrap: true,
  } as AriaMenuOptions<object>;
  const { menuProps } = useMenu(options, state as unknown as TreeState<object>, view);
  return <Frame attributes={menuProps} view={auto?.collectionRef ?? view} {...rest} />;
}

function Frame({
  attributes,
  view,
  busy,
  onScroll,
  onLeave,
  className,
  children,
}: { attributes: object; view: React.Ref<HTMLElement> } & Pick<
  FrameProps,
  "busy" | "onScroll" | "onLeave" | "className" | "children"
>) {
  return (
    <div
      {...attributes}
      ref={view as React.Ref<HTMLDivElement>}
      aria-busy={busy || undefined}
      onScroll={onScroll}
      onPointerLeave={(event) => event.pointerType === "mouse" && onLeave()}
      className={className}
    >
      {children}
    </div>
  );
}

/* ---------- Rows ---------- */

type FaceProps = {
  row: Row;
  on: boolean;
  off: boolean;
  sure: boolean;
  several: boolean;
  actions: boolean;
  check: Check;
  wait: number;
  end?: ReactNode;
};

function OptionRow({ state, ...face }: FaceProps & { state: State }) {
  const element = useRef<HTMLElement>(null);
  const { optionProps, labelProps, descriptionProps } = useOption({ key: face.row.key }, state, element);
  return (
    <Face {...face} element={element} attributes={optionProps} label={labelProps.id} about={descriptionProps.id} />
  );
}

function ActionRow({ state, onChoose, ...face }: FaceProps & { state: State; onChoose: (row: Row) => void }) {
  const element = useRef<HTMLElement>(null);
  const { row } = face;
  const setting = row.item.checked !== undefined;
  const { menuItemProps, labelProps, descriptionProps } = useMenuItem(
    { key: row.key, closeOnSelect: false, onAction: () => onChoose(row), "aria-haspopup": undefined },
    state as unknown as TreeState<object>,
    element,
  );
  const kind = setting
    ? { role: row.single ? "menuitemradio" : "menuitemcheckbox", "aria-checked": row.item.checked }
    : {};
  return (
    <Face
      {...face}
      element={element}
      attributes={{ ...menuItemProps, ...kind }}
      label={labelProps.id}
      about={descriptionProps.id}
    />
  );
}

/** One row, as it looks. */
function Face({
  row,
  on,
  off,
  sure,
  several,
  actions,
  check,
  wait,
  end,
  element,
  attributes,
  label,
  about,
}: FaceProps & { element?: RefObject<HTMLElement | null>; attributes?: object; label?: string; about?: string }) {
  const { item, key } = row;
  const setting = item.checked !== undefined;
  const second = typeof item.disabled === "string" ? item.disabled : item.description;
  const Element = (item.href && !item.disabled ? "a" : "div") as "div";
  return (
    <Element
      {...attributes}
      ref={element as RefObject<HTMLDivElement>}
      data-row={key}
      data-picked={on || undefined}
      aria-disabled={off || undefined}
      className={cn(
        "group/row relative flex min-h-(--row) cursor-default items-center gap-2.5 rounded-(--drop-corner-row) px-2.5 text-start outline-none",
        second && "py-2",
        item.danger && "text-(--drop-danger)",
        off && "text-(--drop-faint) [&_[data-icon]]:opacity-40",
      )}
    >
      {several && !row.create && <Box on={on} check={check} wait={wait} />}
      {row.create ? (
        <Icon d="M8 3.5v9M3.5 8h9" className="size-4 shrink-0 text-(--drop-muted)" />
      ) : (
        item.icon && (
          <span
            data-icon=""
            className={cn(iconBox, !item.danger && "text-(--drop-soft)", second && "self-start pt-px")}
          >
            {item.icon}
          </span>
        )
      )}
      <span className="grid min-w-0 flex-1">
        {/* The question takes the place of the name, and the row keeps its size. */}
        <span
          id={sure ? undefined : label}
          aria-hidden={sure || undefined}
          className={cn(
            "col-start-1 row-start-1 min-w-0 truncate transition-[opacity,translate] duration-200",
            sure && "-translate-y-1 opacity-0",
          )}
        >
          {row.lead && <span className="text-(--drop-muted)">{row.lead} / </span>}
          <Matched text={item.label} at={row.match} />
        </span>
        {item.confirm && (
          <span
            id={sure ? label : undefined}
            aria-hidden={!sure}
            className={cn(
              "col-start-1 row-start-1 min-w-0 truncate font-medium transition-[opacity,translate] duration-200",
              !sure && "translate-y-1 opacity-0",
            )}
          >
            {item.confirm}
          </span>
        )}
        {second && (
          <span id={about} className="mt-0.5 text-[0.8125rem] leading-snug text-pretty text-(--drop-muted)">
            {second}
          </span>
        )}
      </span>
      {item.detail && (
        <span
          dir="auto"
          className={cn("ps-3 text-[0.8125rem] tabular-nums", item.danger ? "opacity-70" : "text-(--drop-muted)")}
        >
          {item.detail}
        </span>
      )}
      {end ??
        (((!actions && !several) || setting) && !row.create && (
          <Tick
            on={setting ? Boolean(item.checked) : on}
            check={check}
            className="size-4 shrink-0 text-(--drop-tone)"
          />
        ))}
    </Element>
  );
}
