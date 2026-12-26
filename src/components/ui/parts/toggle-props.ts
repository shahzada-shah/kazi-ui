import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";

export type ToggleItem = {
  label: string;
  /** What you get when it is picked. Left out, it is the label. */
  value?: string;
  icon?: ReactNode;
  /** A few quiet letters at the end, such as a count. */
  detail?: string;
  disabled?: boolean;
};

export type ToggleMode = "single" | "multiple";
export type ToggleValue<Mode extends ToggleMode = ToggleMode> = Mode extends "multiple" ? string[] : string | null;

/** What every group of toggles takes. */
export type ToggleGroupBaseProps<Mode extends ToggleMode> = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
  Look & {
    /** What is being chosen, for screen readers. */
    label?: string;
    /** The choices: plain words, or items with an icon. */
    items?: readonly (string | ToggleItem)[];
    /** Pick one, or pick several. */
    mode?: Mode;
    /** What is picked, by value. A list in multiple mode. */
    value?: ToggleValue<Mode>;
    /** What is picked at the start, when you do not keep the value yourself. */
    defaultValue?: ToggleValue<Mode>;
    /** Runs on every change. */
    onValueChange?: (value: ToggleValue<Mode>) => void;
    /** Shows only the icons. The labels are still read out. */
    iconOnly?: boolean;
    /** Lets people press the picked one again to pick nothing. Several can always be emptied. */
    clearable?: boolean;
    /** The most that can be picked in multiple mode. */
    max?: number;
    /** The surface they share. */
    variant?: "soft" | "outline" | "quiet";
    /** How a picked one stands out. */
    fill?: "soft" | "solid";
    /** How large they are. */
    size?: ButtonSize;
    /** Puts them under each other. */
    vertical?: boolean;
    /** Makes them share the full width equally. */
    stretch?: boolean;
    /** The name of the value in a form. In multiple mode it is sent once for each. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
  };
