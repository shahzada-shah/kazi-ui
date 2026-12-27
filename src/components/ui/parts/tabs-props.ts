import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";

export type TabItem = {
  label: string;
  /** Its name in `value`. Left out, it is the label. */
  value?: string;
  icon?: ReactNode;
  /** A few quiet letters after the words, such as a count. */
  detail?: ReactNode;
  /** What shows while it is picked. */
  content?: ReactNode;
  disabled?: boolean;
};

/** What every set of tabs takes. */
export type TabsBaseProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  Look & {
    /** What the tabs are of, for screen readers. */
    label?: string;
    /** The tabs, with what is in them. */
    items?: readonly (string | TabItem)[];
    /** Which one shows, by value. */
    value?: string;
    /** Which one shows at the start. Left out, it is the first. */
    defaultValue?: string;
    /** Runs when another one is picked. */
    onValueChange?: (value: string) => void;
    /** A line under the words, a track with a raised piece, or a quiet mark behind the words. */
    variant?: "line" | "track" | "quiet";
    /** How large they are. */
    size?: ButtonSize;
    /** Puts the tabs under each other, beside what they show. */
    vertical?: boolean;
    /** Makes them share the full width equally. */
    stretch?: boolean;
    /** When they do not fit, adds a button at each side to go through them. They always scroll, and fade where there is more. */
    arrows?: boolean;
    /** Waits for Enter before the arrow keys change what shows, for tabs that take a while to load. */
    manual?: boolean;
    /** Keeps the others in the page while they are hidden, so what was typed there stays. */
    keep?: boolean;
    /** How what they show comes in: from the side of its tab, as a fade, or at once. */
    panelMotion?: "slide" | "fade" | "none";
    /** How fast the mark moves, by name or in milliseconds up to 800. */
    markSpeed?: "slow" | "normal" | "fast" | number;
  };
