import type { ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";

/** What a check box and a switch have in common. */
export type ChoiceBaseProps = Look & {
  /** The words beside it. A press on them counts too. Without them, give it an `aria-label`. */
  label?: ReactNode;
  /** A quieter line under the words. */
  hint?: ReactNode;
  /** What is wrong. It takes the place of the hint, and is read out. */
  error?: ReactNode;
  /** On its own, or as a card that can be pressed anywhere. */
  variant?: "plain" | "card";
  /** How large it is. */
  size?: ButtonSize;
};

export type RadioItem = {
  label: string;
  /** What you get when it is picked. Left out, it is the label. */
  value?: string;
  /** A quieter line under the words. */
  hint?: string;
  /** A few quiet letters at the end, such as a price. */
  detail?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};
