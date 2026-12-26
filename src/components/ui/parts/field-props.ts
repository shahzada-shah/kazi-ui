import type { ReactNode } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./button-props";

/** What every field you type in takes. */
export type FieldBaseProps = Look & {
  /** What goes in it. */
  label?: string;
  /** Above the field, or inside it, from where it steps up once there is something to read. */
  labelAt?: "above" | "inside";
  /** A line under it that helps. */
  hint?: ReactNode;
  /** What is wrong with it. It takes the place of the hint, and is read out. */
  error?: ReactNode;
  /** Outline and soft are for forms. Quiet has no box until someone points at it, for a title that can be edited in place. */
  variant?: "outline" | "soft" | "quiet";
  /** How large it is. Each is as tall as a button of that size. */
  size?: ButtonSize;
  /** Counts the characters. With a `maxLength` it shows how many are left near the end. */
  count?: boolean;
  /** How it says no: a small nudge to the side when an error comes in, or nothing. */
  errorMotion?: "nudge" | "none";
  /** Runs on every change, with the text. */
  onValueChange?: (value: string) => void;
};
