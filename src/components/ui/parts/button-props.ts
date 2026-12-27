import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";

/* Kept apart from the code, so an app that checks its types reads only these. */

export type ButtonVariant = "solid" | "soft" | "outline" | "quiet";
export type ButtonSize = "small" | "medium" | "large";
/** The four kinds of news. */
export type Tone = "info" | "success" | "warning" | "danger";

/** What every button takes. */
export type ButtonBaseProps = Omit<ComponentProps<"button">, "disabled"> &
  Look & {
    /** How much it stands out. Use one solid button in a view. In a group, the group decides. */
    variant?: ButtonVariant;
    /** How large it is. Each is as tall as a dropdown of that size. */
    size?: ButtonSize;
    /** Dims it and takes no input. Give the reason as text, and it is shown to anyone who tries. */
    disabled?: boolean | string;
  };

/** What a group of buttons takes. */
export type ButtonGroupBaseProps = ComponentProps<"div"> &
  Look & {
    /** What the buttons have in common, for screen readers. */
    label?: string;
    /** The surface they share. */
    variant?: ButtonVariant;
    /** How large they are. */
    size?: ButtonSize;
    /** Puts them under each other. */
    vertical?: boolean;
    /** Dims all of them and takes no input. */
    disabled?: boolean;
    /** The buttons. */
    children?: ReactNode;
  };
