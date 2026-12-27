"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { caretRect, replaceBefore, wordsBefore, writtenIn, type Written } from "@/lib/caret";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { placeOf, SuggestList, suggestKeys, type Suggestion } from "./suggest";

export type SlashCommand = {
  label: string;
  /** Its name for your app. Left out, it is the label. */
  value?: string;
  /** A few quiet words, or the keys that do the same. */
  hint?: ReactNode;
  icon?: ReactNode;
  /** The heading it stands under. */
  group?: string;
  /** Other words it can be found by. */
  words?: readonly string[];
  /** What is written in place of the sign. Left out, the sign only goes. */
  insert?: string;
  disabled?: boolean;
  /** Runs once the sign is gone. */
  onSelect?: () => void;
};

export type SlashMenuBaseProps<Command extends SlashCommand = SlashCommand> = Omit<ComponentProps<"div">, "onSelect"> &
  Look & {
    /** What it offers, in order. Those of one group stand together. */
    commands?: readonly Command[];
    /** The sign that opens it. */
    sign?: string;
    /** Runs with the one that was picked. */
    onCommand?: (command: Command) => void;
    /** What the list says when nothing fits. */
    empty?: string;
    /** What the list is, for screen readers. */
    label?: string;
    /** The field: an Input, a Textarea, a Prompt Composer or an Editor. */
    children?: ReactNode;
  };

type Asking = { query: string; element: Written };

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
export const nameOf = ({ value, label }: SlashCommand) => value ?? label;
/** Those that fit come in the order they were given, with a match at the start first. */
export function find<Command extends SlashCommand>(commands: readonly Command[], query: string) {
  const asked = plain(query.trim());
  if (!asked) return [...commands];
  const rank = (command: Command) => {
    const names = [command.label, ...(command.words ?? [])].map(plain);
    return names[0].startsWith(asked)
      ? 0
      : names.some((name) => name.split(/\s+/).some((word) => word.startsWith(asked)))
        ? 1
        : names.some((name) => name.includes(asked))
          ? 2
          : 3;
  };
  // Groups stay together, also when one of their rows fits better.
  const found = commands.map((command) => ({ command, rank: rank(command) })).filter(({ rank: at }) => at < 3);
  const best = new Map<string, number>();
  for (const { command, rank: at } of found)
    best.set(command.group ?? "", Math.min(best.get(command.group ?? "") ?? 9, at));
  return found
    .sort(
      (one, other) =>
        best.get(one.command.group ?? "")! - best.get(other.command.group ?? "")! ||
        (one.command.group === other.command.group ? one.rank - other.rank : 0),
    )
    .map(({ command }) => command);
}

export function SlashBase<Command extends SlashCommand>({
  commands = [],
  sign = "/",
  onCommand,
  empty = "Nothing fits that",
  label = "Commands",
  children,
  accent,
  theme,
  motion,
  corners,
  offers,
  onOpen,
  row,
  onPick,
  keys: more,
  ...props
}: SlashMenuBaseProps<Command> & {
  /** Decides what is offered for some words. */
  offers?: (commands: readonly Command[], query: string) => Command[];
  /** Runs when it opens or closes. */
  onOpen?: (open: boolean) => void;
  /** Draws more at the end of a row. */
  row?: (command: Command) => ReactNode;
  /** Runs before one is taken. It says yes when it stays open. */
  onPick?: (command: Command, clear: () => void) => boolean;
  /** More keys. It says yes when it took one. */
  keys?: (event: KeyboardEvent, command: Command | undefined, query: string, clear: () => void) => boolean;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [at, setAt] = useState(0);
  // Where Escape closed it, so it stays closed until another sign is typed.
  const shut = useRef(false);
  const open = asking !== null;
  const found = asking ? (offers ?? find)(commands, asking.query) : [];
  const chosen = found[Math.min(at, found.length - 1)];
  const spot = Math.max(0, Math.min(at, found.length - 1));

  const close = () => {
    if (!open) return;
    setAsking(null);
    onOpen?.(false);
  };
  function look(target: EventTarget | null) {
    const element = writtenIn(target);
    const before = element && wordsBefore(element);
    const start = before ? before.lastIndexOf(sign) : -1;
    const query = before && start >= 0 ? before.slice(start + sign.length) : "";
    // It has to start a word. An address such as /docs/start is not a command.
    const starts =
      element &&
      before &&
      start >= 0 &&
      (start === 0 || /[\s([{"'“]/.test(before[start - 1])) &&
      !/^\s|\s.*\s/.test(query) &&
      query.length < 40;
    if (!starts) {
      shut.current = false;
      return close();
    }
    if (shut.current || (asking?.query === query && asking.element === element)) return;
    // With words that fit nothing and a space, someone is only writing.
    if (/\s/.test(query) && !(offers ?? find)(commands, query).length) return close();
    if (!open) onOpen?.(true);
    setAsking({ query, element });
    setAt(0);
  }
  /** Takes away what was typed to find it, and leaves the sign. */
  const clear = () => {
    if (asking?.query) replaceBefore(asking.element, asking.query.length, "");
    setAt(0);
  };
  const pick = (command: Command | undefined) => {
    if (!command || command.disabled || !asking) return;
    if (onPick?.(command, clear)) return;
    const { element, query } = asking;
    close();
    replaceBefore(element, sign.length + query.length, command.insert ?? "");
    command.onSelect?.();
    onCommand?.(command);
  };
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if (!asking || writtenIn(event.target) !== asking.element) return;
    if (more?.(event, chosen, asking.query, clear)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const leave = () => {
      shut.current = true;
      close();
    };
    suggestKeys(event, { count: found.length, at: spot, go: setAt, pick: (index) => pick(found[index]), close: leave });
  }

  // The field says which row is up, though the list is not its own.
  const element = asking?.element;
  const active = open && chosen ? placeOf(id, spot) : null;
  useEffect(() => {
    if (!element) return;
    element.setAttribute("aria-controls", id);
    if (active) element.setAttribute("aria-activedescendant", active);
    else element.removeAttribute("aria-activedescendant");
    return () => {
      element.removeAttribute("aria-controls");
      element.removeAttribute("aria-activedescendant");
    };
  }, [element, active, id]);

  return (
    <div
      {...props}
      data-kazi=""
      className={cn("w-full min-w-0", props.className)}
      ref={box}
      onInput={(event) => {
        props.onInput?.(event);
        look(event.target);
      }}
      onKeyUp={(event) => {
        props.onKeyUp?.(event);
        if (/^(Arrow(Left|Right)|Home|End)$/.test(event.key)) look(event.target);
      }}
      onClick={(event) => {
        props.onClick?.(event);
        if (open) look(event.target);
      }}
      onKeyDownCapture={keys}
      onBlur={(event) => {
        props.onBlur?.(event);
        close();
      }}
    >
      {children}
      {asking && (
        <SuggestList
          id={id}
          label={label}
          items={found.map((command): Suggestion => ({
            label: command.label,
            value: nameOf(command),
            icon: command.icon,
            group: command.group,
            disabled: command.disabled,
            hint: row?.(command) ?? command.hint,
          }))}
          at={spot}
          onAt={setAt}
          onPick={(index) => pick(found[index])}
          onClose={close}
          from={() => caretRect(asking.element, sign.length + asking.query.length)}
          empty={empty}
          looks={{ accent, theme, motion, corners }}
        />
      )}
      <span role="status" className="sr-only">
        {asking ? `${found.length} ${found.length === 1 ? "command" : "commands"}` : ""}
      </span>
    </div>
  );
}
