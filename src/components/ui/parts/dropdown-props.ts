import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { DropdownItem, DropdownItems, DropdownMode } from "../dropdown-items";

/* Kept apart from the code, so an app that checks its types reads only these. */

/** Fetches items for what was typed. The signal says when the answer is no longer needed. */
export type DropdownSource = (typed: string, signal: AbortSignal) => Promise<DropdownItems>;

export type DropdownValue<Mode extends DropdownMode = DropdownMode> = Mode extends "multiple"
  ? string[]
  : string | null;

export type DropdownLabels = {
  choose: string;
  search: string;
  more: string;
  clear: string;
  all: string;
  loading: string;
  empty: string;
  noMatches: string;
  failed: string;
  retry: string;
  create: (typed: string) => string;
  picked: (count: number) => string;
};

/** What every dropdown takes, however it opens. */
export type DropdownBaseProps<Mode extends DropdownMode> = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
  Look & {
    /** What is in it: plain words, items, or groups of them. A function fetches them, and is asked again as someone types. */
    items?: DropdownItems | DropdownSource;
    /** Pick one, pick several, or do something. Left out, it is pick one. */
    mode?: Mode;
    /** What is picked, by value. A list in multiple mode. */
    value?: DropdownValue<Mode>;
    /** What is picked at the start, when you do not keep the value yourself. */
    defaultValue?: DropdownValue<Mode>;
    /** Runs on every change. */
    onValueChange?: (value: DropdownValue<Mode>) => void;
    /** Runs with the value of an action that was picked. */
    onAction?: (value: string) => void;
    /** Runs when it opens and closes. */
    onOpenChange?: (open: boolean) => void;
    /** Its name: above a field, on a button, and for screen readers everywhere else. */
    label?: string;
    /** Shown while nothing is picked. */
    placeholder?: string;
    /** A line of help under a field. */
    hint?: string;
    /** What is wrong, in place of the hint. */
    error?: string;
    /** Shown on what opens it: any icon, or a photo in the icon variant. */
    icon?: ReactNode;
    /** A search box on top. Left out, it comes by itself with more than ten options. */
    search?: boolean;
    /** Lets people add what they typed as a new option. Add it to your items and return its value, and it is picked. */
    onCreate?: (typed: string) => string | void;
    /** Adds a button that empties a field. */
    clearable?: boolean;
    /** How a check comes in: it draws itself, pops, or fills from the middle. */
    checkMotion?: "draw" | "pop" | "fill" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    checkSpeed?: "slow" | "normal" | "fast" | number;
    /** The most that can be picked in multiple mode. */
    max?: number;
    /** Shown on top of the list, such as whose account it is. */
    header?: ReactNode;
    /** Items to know by name before a fetched list has arrived. */
    known?: DropdownItem[];
    /** Which edge of what opens it the list lines up with. */
    align?: "start" | "end";
    /** How large it is. */
    size?: "small" | "medium" | "large";
    /** The name of the value in a form. In multiple mode it is sent once for each. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };

export const english: DropdownLabels = {
  choose: "Choose",
  search: "Search",
  more: "More",
  clear: "Clear",
  all: "Select all",
  loading: "Loading",
  empty: "Nothing here yet",
  noMatches: "No matches",
  failed: "This did not load",
  retry: "Try again",
  create: (typed) => `Add “${typed}”`,
  picked: (count) => `${count} selected`,
};
