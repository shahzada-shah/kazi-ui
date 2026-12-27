"use client";

import { getLocalTimeZone, parseDate, type CalendarDate } from "@internationalized/date";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { CalendarState, RangeCalendarState } from "react-stately";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useToday } from "@/hooks/use-today";
import type { Look } from "@/lib/look";
import {
  addDays,
  addMonths,
  isBlocked,
  monthEnd,
  monthStart,
  rangeFits,
  weeksOf,
  weekStartOf,
  yearOf,
  type CalendarLimits,
  type CalendarRules,
} from "../calendar-dates";
import { isRightToLeft } from "./calendar-parts";

export type Level = "days" | "months" | "years";
export const LEVELS: Level[] = ["days", "months", "years"];

/** What is on screen at once. `start` is its first day. */
export type CalendarView = {
  start: (day: string) => string;
  end: (start: string) => string;
  shows: (day: string, start: string) => boolean;
  step: (start: string, by: number) => string;
};

export const monthView: CalendarView = {
  start: monthStart,
  end: monthEnd,
  shows: (day, start) => monthStart(day) === start,
  step: addMonths,
};

/** One week at a time. */
const weekView = (first: number): CalendarView => ({
  start: (day) => weekStartOf(day, first),
  end: (start) => addDays(start, 6),
  shows: (day, start) => weekStartOf(day, first) === start,
  step: (start, by) => addDays(start, by * 7),
});

/** A strip of one week, which opens into its month, and closes on the week that matters most. */
export function useStrip(strip: boolean, first: number) {
  const [expanded, setExpanded] = useState(false);
  const week = strip && !expanded;
  const title = <Value>({ start, picked, today, isShown, setTurned, level }: CalendarPicker<Value>) => ({
    day: level === "days" ? monthStart(week ? addDays(start, 3) : start) : start,
    ...(strip && {
      expanded,
      onPress() {
        setExpanded(!expanded);
        if (!expanded) return setTurned(addDays(start, 3));
        const inView = weeksOf(start, first, true).flat();
        setTurned(picked.find((day) => inView.includes(day)) ?? (isShown(today) ? today : start));
      },
    }),
  });
  return { week, view: week ? weekView(first) : undefined, title };
}

/** Long enough to see the last pick land before a field closes. */
const CLOSE_MS = 240;

export type CalendarOptions<Value> = {
  rules: (today: string) => CalendarRules<Value>;
  limits: CalendarLimits;
  value: Value | undefined;
  defaultValue: Value | undefined;
  onValueChange: ((value: Value) => void) | undefined;
  view?: CalendarView;
  weekStart: number;
  defaultMonth: string | undefined;
  onMonthChange: ((month: string) => void) | undefined;
  field: boolean;
  disabled: boolean;
  motion: Look["motion"];
  /** Whether a field stays open after a pick, since there is more to choose. */
  staysOpen?: (value: Value) => boolean;
};

/** What is picked, what is on screen and what is under the pointer, and the state React Aria works with. */
export function useCalendarPicker<Value>({
  rules: rulesOf,
  limits,
  value,
  defaultValue,
  onValueChange,
  view = monthView,
  weekStart,
  defaultMonth,
  onMonthChange,
  field,
  disabled,
  motion,
  staysOpen,
}: CalendarOptions<Value>) {
  const today = useToday();
  const reduced = useReducedMotion();
  const still = reduced || motion === "none";
  const rules = rulesOf(today);
  const { min, max } = limits;
  const blocked = (day: string) => isBlocked(day, limits);

  /* ---------- What is picked ---------- */

  const [kept, setKept] = useState<Value>(defaultValue ?? rules.empty);
  const saved = value === undefined ? kept : value;
  // Someone can type, and see it on the calendar before it counts.
  const [typed, setTyped] = useState<string | null>(null);
  const read = typed ? rules.read(typed) : null;
  const preview = read && rules.isAllowed(read) ? read : null;
  const current = preview ?? saved;
  const picked = rules.days(current);
  const done = rules.isDone(current);

  function change(next: Value) {
    setKept(next);
    setTyped(null);
    onValueChange?.(next);
  }

  /* ---------- What is on screen ---------- */

  const [level, setLevel] = useState<Level>("days");
  const [turned, setTurned] = useState<string | null>(null);
  const shown = turned ?? picked[0] ?? (defaultMonth || today || "2000-01-01");
  // Until the browser says what day it is, there may be no month to show.
  const ready = Boolean(turned ?? picked[0] ?? (defaultMonth || today));

  function startOf(day: string) {
    if (level === "months") return `${day.slice(0, 4)}-01-01`;
    if (level === "years") return `${String(yearOf(day) - (yearOf(day) % 12)).padStart(4, "0")}-01-01`;
    return view.start(day);
  }
  const start = startOf(shown);
  const isShown = (day: string) => view.shows(day, view.start(start));

  function show(day: string) {
    setTurned(day);
    if (monthStart(day) !== monthStart(shown)) onMonthChange?.(monthStart(day));
  }

  const turn = (by: number) =>
    show(level === "days" ? view.step(start, by) : addMonths(start, by * (level === "years" ? 144 : 12)));

  const canTurn = (by: number) => {
    const edge = by < 0 ? min : max;
    if (!edge || level !== "days") return true;
    return by < 0 ? start > edge.slice(0, 10) : view.end(start) < edge.slice(0, 10);
  };

  // A value from outside, or from typing, brings its month up.
  const key = picked.join();
  const [seen, setSeen] = useState(key);
  if (seen !== key) {
    setSeen(key);
    if (picked.length > 0 && !picked.some(isShown)) {
      setTurned(picked[0]);
      setLevel("days");
    } else if (!turned) setTurned(shown);
  }

  /** Changes the value and stays on this month, even when the day picked is one of its neighbors at the edge. */
  function changeHere(next: Value) {
    setTurned(shown);
    setSeen(rules.days(next).join());
    change(next);
  }

  /* ---------- Picking ---------- */

  const [active, setActive] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);

  function reveal() {
    if (disabled || open) return;
    clearTimeout(closing.current);
    setLevel("days");
    setOpen(true);
  }

  function close(refocus = false) {
    clearTimeout(closing.current);
    if (refocus && panel.current?.contains(document.activeElement)) input.current?.focus({ preventScroll: true });
    setOpen(false);
    setNear(null);
  }

  /** A field closes by itself once there is nothing left to choose. */
  function settle(next: Value) {
    if (!field || !rules.isDone(next) || staysOpen?.(next)) return;
    clearTimeout(closing.current);
    closing.current = setTimeout(() => close(true), still ? 0 : CLOSE_MS);
  }

  function clear() {
    change(rules.empty);
    setNear(null);
  }

  /** What was there before a range was started, for Escape. */
  const before = useRef<Value>(rules.empty);
  /** A finger that slid to another month picks nothing. */
  const swiped = useRef(false);

  function pick(day: string) {
    if (disabled || swiped.current || blocked(day)) return;
    const next = rules.pick(current, day);
    if (rules.kind === "range" && !rules.isDone(next)) before.current = done ? current : rules.empty;
    setActive(day);
    setNear(null);
    changeHere(next);
    settle(next);
  }

  /* ---------- Dragging the end of a range ---------- */

  // The end that stays where it is, while the other one is held.
  const [held, setHeld] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ held: null as string | null, on: false, last: null as string | null });
  const partial = rules.kind === "range" && picked.length === 1 && !done ? picked[0] : null;
  const anchor = held ?? partial;

  function hold(day: string | null) {
    drag.current.held = day;
    setHeld(day);
  }

  /** A finger that slides across turns the page. */
  function swipe(event: ReactPointerEvent<HTMLElement>) {
    swiped.current = false;
    const { clientX, clientY, pointerType, currentTarget } = event;
    if (disabled || level !== "days" || pointerType !== "touch") return;
    const lift = (up: PointerEvent) => {
      window.removeEventListener("pointerup", lift, true);
      window.removeEventListener("pointercancel", lift, true);
      const across = up.clientX - clientX;
      // Dragging the end of a range is not a swipe.
      if (
        up.type === "pointercancel" ||
        drag.current.on ||
        Math.abs(across) < 44 ||
        Math.abs(up.clientY - clientY) > Math.abs(across)
      )
        return;
      swiped.current = true;
      const by = across < 0 !== isRightToLeft(currentTarget) ? 1 : -1;
      if (canTurn(by)) turn(by);
    };
    window.addEventListener("pointerup", lift, true);
    window.addEventListener("pointercancel", lift, true);
  }

  /** Ends a drag on a day, or on the last one it could end on. */
  function drop(day?: string) {
    const from = drag.current.held ?? partial;
    const fits = (to: string | null | undefined): to is string => Boolean(from && to && rangeFits(from, to, limits));
    const to = fits(day) ? day : drag.current.last;
    drag.current.last = null;
    hold(null);
    setNear(null);
    if (!from || !fits(to)) return;
    const next = rules.span(current, from, to);
    setActive(to);
    changeHere(next);
    settle(next);
  }

  /* ---------- For React Aria ---------- */

  const [focused, setFocused] = useState(false);
  const candidates = [active, ...picked, today, defaultMonth?.slice(0, 10)];
  const within = (day: string) =>
    min && day < min.slice(0, 10) ? min.slice(0, 10) : max && day > max.slice(0, 10) ? max.slice(0, 10) : day;
  const stop = within(candidates.find((day) => day && isShown(day)) ?? view.start(start));

  function walk(to: string) {
    const day = within(to);
    setActive(day);
    setNear(day);
    if (!isShown(day)) show(day);
  }

  const asDate = (day: string) => parseDate(day);
  const first = weekStartOf(stop, weekStart);
  const viewStart = view.start(start);
  const outOfReach = (date: CalendarDate) => isBlocked(date.toString(), { min, max });
  const shared = {
    isDisabled: disabled,
    isReadOnly: false,
    visibleDuration: { months: 1 },
    visibleRange: { start: asDate(viewStart), end: asDate(view.end(viewStart)) },
    minValue: min ? asDate(min.slice(0, 10)) : null,
    maxValue: max ? asDate(max.slice(0, 10)) : null,
    timeZone: getLocalTimeZone(),
    validationState: null,
    isValueInvalid: false,
    focusedDate: asDate(stop),
    setFocusedDate: (date: CalendarDate) => walk(date.toString()),
    focusNextDay: () => walk(addDays(stop, 1)),
    focusPreviousDay: () => walk(addDays(stop, -1)),
    focusNextRow: () => walk(addDays(stop, 7)),
    focusPreviousRow: () => walk(addDays(stop, -7)),
    focusNextPage: () => turn(1),
    focusPreviousPage: () => turn(-1),
    focusSectionStart: () => walk(first),
    focusSectionEnd: () => walk(addDays(first, 6)),
    focusNextSection: (larger?: boolean) => walk(addMonths(stop, larger ? 12 : 1)),
    focusPreviousSection: (larger?: boolean) => walk(addMonths(stop, larger ? -12 : -1)),
    selectFocusedDate: () => pick(stop),
    isFocused: focused,
    setFocused,
    isInvalid: outOfReach,
    isCellFocused: (date: CalendarDate) => focused && date.toString() === stop,
    isCellDisabled: (date: CalendarDate) => disabled || outOfReach(date),
    isCellUnavailable: (date: CalendarDate) => Boolean(limits.unavailable?.(date.toString())),
    isPreviousVisibleRangeInvalid: () => !canTurn(-1),
    isNextVisibleRangeInvalid: () => !canTurn(1),
    getDatesInWeek: () => [],
    getWeeksInMonth: () => 6,
  };

  const pickDate = {
    ...shared,
    isSelected: (date: CalendarDate) => picked.includes(date.toString()),
    selectDate: (date: CalendarDate) => pick(date.toString()),
    setValue() {},
  };
  const oneDay: CalendarState<"single"> = {
    ...pickDate,
    selectionMode: "single",
    value: picked[0] ? asDate(picked[0]) : null,
  };
  const someDays: CalendarState<"multiple"> = { ...pickDate, selectionMode: "multiple", value: picked.map(asDate) };

  const [from, to] = anchor ? [anchor, near ?? anchor].sort() : done ? picked : [];
  const range: RangeCalendarState<CalendarDate> = {
    ...shared,
    isSelected: (date) =>
      Boolean(from && to && date.toString() >= from && date.toString() <= to) && !blocked(date.toString()),
    value: done && picked.length === 2 ? { start: asDate(picked[0]), end: asDate(picked[1]) } : null,
    setValue() {},
    anchorDate: anchor ? asDate(anchor) : null,
    highlightedRange: from && to ? { start: asDate(from), end: asDate(to) } : null,
    isDragging: dragging,
    selectDate: (date) => {
      if (swiped.current) return;
      if (drag.current.held || (drag.current.on && drag.current.last)) drop(date.toString());
      else {
        drag.current.last = null;
        pick(date.toString());
      }
    },
    highlightDate(date) {
      const day = date.toString();
      setNear(day);
      // Only days it can end on count, and only while it is dragged.
      if (
        drag.current.on &&
        anchor &&
        day !== drag.current.last &&
        (drag.current.last || day !== anchor) &&
        rangeFits(anchor, day, limits)
      )
        drag.current.last = day;
    },
    setAnchorDate(date) {
      if (!date) {
        // Escape takes back a range that was only started.
        if (held) hold(null);
        else if (partial) changeHere(before.current);
      } else if (drag.current.held) {
        // Pressed and let go in the same place, so a new range starts there.
        before.current = current;
        hold(null);
        changeHere(rules.pick(current, date.toString()));
      } else hold(date.toString());
    },
    setDragging(on) {
      if (drag.current.on === on) return;
      drag.current.on = on;
      setDragging(on);
      if (on) drag.current.last = null;
      else if (drag.current.last) drop();
      // What a press on its own means comes with the click, a moment later.
      else if (drag.current.held) setTimeout(() => !drag.current.on && hold(null), 60);
    },
    clearSelection: clear,
    // Going somewhere else leaves a range that was only started as it is.
    commitSelection() {},
    focusNearestAvailableDate(date) {
      walk(addDays(date.toString(), max && date.toString() >= max.slice(0, 10) ? -1 : 1));
      setFocused(true);
    },
  };
  const state = { day: oneDay, days: someDays, range }[rules.kind];

  /* ---------- Typing ---------- */

  /** Takes what was typed. False when it means nothing. */
  function commit(leaving = false) {
    if (typed === null) return true;
    if (preview) change(preview);
    else if (!typed.trim()) clear();
    else if (leaving) setTyped(null);
    else return false;
    if (!leaving) close();
    return true;
  }

  return {
    ...{
      rules,
      limits,
      today,
      still,
      saved,
      current,
      picked,
      done,
      change,
      clear,
      settle,
      pick,
      blocked,
      preview,
      typed,
      setTyped,
      commit,
    },
    ...{
      level,
      setLevel,
      start,
      shown,
      ready,
      isShown,
      show,
      turn,
      canTurn,
      turned: turned !== null,
      setTurned,
      weekStart,
    },
    ...{ near, setNear, anchor, held, swipe, state, open, reveal, close, disabled },
    ...{ input: input as RefObject<HTMLInputElement | null>, panel: panel as RefObject<HTMLDivElement | null> },
  };
}

export type CalendarPicker<Value = unknown> = ReturnType<typeof useCalendarPicker<Value>>;
