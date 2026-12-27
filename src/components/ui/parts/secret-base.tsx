"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "../button";
import { Input, type InputProps } from "../input";
import { EyeIcon, EyeOffIcon } from "./signs";
import { CopyButton } from "./copy-button";

export type SecretBaseProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "onValueChange"
  | "stepper"
  | "clearable"
  | "count"
  | "labels"
  | "end"
  | "readOnly"
> & {
  /** What is kept secret. It is only on the page while it is shown. */
  value?: string;
  /** How many letters at the end stay readable, so people know which one it is. */
  ending?: number;
  /** Leaves out the button that shows it. */
  hidden?: boolean;
  /** Leaves out the button that copies it. */
  noCopy?: boolean;
  /** Runs once it was shown, or copied. */
  onReveal?: () => void;
  /** Called once it is copied. */
  onCopied?: () => void;
  /** What the button says to screen readers. */
  revealLabel?: string;
};

export function SecretBase({
  value = "",
  ending = 4,
  hidden = false,
  noCopy = false,
  onReveal,
  onCopied,
  revealLabel = "Show it",
  label,
  disabled,
  shown: given,
  press,
  ...props
}: SecretBaseProps & {
  shown?: boolean;
  /** Takes the place of a press on the button. */ press?: ComponentProps<"button">;
}) {
  const [kept, setKept] = useState(false);
  const shown = given ?? kept;
  const tail = ending > 0 && value.length > ending * 2 ? value.slice(-ending) : "";
  const quiet = { size: "small", variant: "quiet", disabled, className: "[--btn:1.75rem]" } as const;
  return (
    <Input
      {...props}
      label={label}
      aria-label={props["aria-label"] ?? (label ? undefined : "Secret")}
      readOnly
      disabled={disabled}
      autoComplete="off"
      spellCheck={false}
      value={shown ? value : value && `${"•".repeat(12)}${tail}`}
      style={{ ...props.style }}
      className={props.className}
      end={
        <span className="-me-2 flex font-sans">
          {!hidden && (
            <Button
              {...quiet}
              icon={shown ? <EyeOffIcon /> : <EyeIcon />}
              aria-label={revealLabel}
              aria-pressed={shown}
              onClick={() => {
                setKept(!shown);
                if (!shown) onReveal?.();
              }}
              {...press}
            />
          )}
          {!noCopy && (
            <CopyButton {...quiet} label={label ? `Copy ${label}` : "Copy"} value={value} onCopied={onCopied} />
          )}
        </span>
      }
    />
  );
}
