"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Sayings, Stack, useStill } from "./button-parts";
import type { ButtonSize, ButtonVariant } from "./button-props";
import { CheckIcon, CopyIcon } from "./signs";

export type CopyButtonProps = Look & {
  value?: string;
  children?: ReactNode;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  copiedLabel?: string;
  failedLabel?: string;
  onCopied?: (value: string) => void;
  onFailedChange?: (failed: boolean) => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/** Puts something on the clipboard, and says so. */
export function CopyButton({
  value = "",
  children,
  label,
  variant = "quiet",
  size = "small",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  onCopied,
  onFailedChange,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: CopyButtonProps) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const still = useStill(motion);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
      onCopied?.(value);
    } catch {
      next = "failed";
    }
    setState(next);
    onFailedChange?.(next === "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setState("ready");
      onFailedChange?.(false);
    }, 2000);
  }

  const done = state === "copied";
  const sign = (
    <Stack
      at={done ? 1 : 0}
      still={still}
      items={[<CopyIcon key="copy" size="1.15em" />, <CheckIcon key="done" size="1.15em" />]}
    />
  );
  return (
    <>
      <Button
        {...{ accent, theme, motion, corners }}
        variant={variant}
        size={size}
        icon={children ? undefined : sign}
        aria-label={children ? undefined : (label ?? "Copy")}
        disabled={disabled}
        onClick={copy}
        className={className}
        style={style}
      >
        {children ? (
          <Sayings
            lead={sign}
            at={state === "ready" ? 0 : done ? 1 : 2}
            still={still}
            items={[children, copiedLabel, failedLabel]}
          />
        ) : undefined}
      </Button>
      <span data-kazi="" role="status" className="sr-only">
        {state === "ready" ? "" : done ? copiedLabel : failedLabel}
      </span>
    </>
  );
}
