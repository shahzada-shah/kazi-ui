import type { ComponentProps } from "react";
import type { Look } from "@/lib/look";

/* Kept apart from the code, so an app that checks its types reads only these. */

export type CalendarLabels = {
  today: string;
  clear: string;
  open: string;
  previous: string;
  next: string;
};

export const english: CalendarLabels = {
  today: "Today",
  clear: "Clear",
  open: "Open the calendar",
  previous: "Previous",
  next: "Next",
};

/** What every calendar takes besides its value. */
export type CalendarBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> &
  Look & {
    /** The first day that can be picked. */
    min?: string;
    /** The last day that can be picked. */
    max?: string;
    /** Days that cannot be picked. */
    unavailable?: (day: string) => boolean;
    /** The fewest days in a range. */
    minDays?: number;
    /** Keeps a range from running over days that cannot be picked, as for a hotel room. */
    unbroken?: boolean;
    /** Shows the number of each week. */
    weekNumbers?: boolean;
    /** The first day of the week, where 0 is Sunday. Left out, it follows the locale. */
    weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** The language of its names and of what a screen reader says. */
    locale?: string;
    /** How large the days are. */
    size?: "small" | "medium" | "large";
    /** A day in the month to open on. Left out, it is the value, or today. */
    defaultMonth?: string;
    /** Runs when another month comes up, with its first day. Use it to load what is on. */
    onMonthChange?: (month: string) => void;
    /** Shown above a field. */
    label?: string;
    /** Shown in an empty field. */
    placeholder?: string;
    /** The name of the value in a form. Both ends of a range are joined by a slash. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };
