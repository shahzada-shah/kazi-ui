"use client";

import { useState, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Input } from "./input";
import type { ButtonSize, ButtonVariant } from "./parts/button-props";
import { CopyButton } from "./parts/copy-button";

export type ClipboardProps = Look & {
  /** What is copied. */
  value?: string;
  /** Words on the button. Without any it is a round button with an icon. */
  children?: ReactNode;
  /** A button on its own, or a field that shows what is copied with the button in it. */
  mode?: "button" | "field";
  /** What it copies: the label of the field, or the name of the button for screen readers. */
  label?: string;
  /** A line under the field that helps. */
  hint?: ReactNode;
  /** How much the button stands out. */
  variant?: ButtonVariant;
  /** How large it is. */
  size?: ButtonSize;
  /** What it says once it is copied. */
  copiedLabel?: string;
  /** What it says when the browser does not allow it. */
  failedLabel?: string;
  /** Runs once it is copied. */
  onCopied?: (value: string) => void;
  /** Off: it can be seen, and not used. */
  disabled?: boolean;
  /** Your own classes. They win over the built-in ones. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

export function Clipboard({
  children,
  mode = "button",
  label,
  hint,
  variant = "soft",
  size = "medium",
  className,
  style,
  ...props
}: ClipboardProps) {
  const [failed, setFailed] = useState(false);
  if (mode === "button")
    return (
      <CopyButton {...props} label={label} variant={variant} size={size} className={className} style={style}>
        {children}
      </CopyButton>
    );
  const { value, disabled, accent, theme, motion, corners, failedLabel = "Could not copy" } = props;
  return (
    <Input
      {...{ accent, theme, motion, corners }}
      readOnly
      value={value ?? ""}
      label={label}
      aria-label={label ? undefined : "Copy"}
      hint={failed ? failedLabel : hint}
      size={size}
      disabled={disabled}
      className={className}
      style={style}
      onFocus={(event) => event.target.select()}
      end={
        <CopyButton
          {...props}
          label={label ? `Copy ${label}` : "Copy"}
          onFailedChange={setFailed}
          className="-me-2 [--btn:1.75rem]"
        />
      }
    />
  );
}
