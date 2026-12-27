"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { Popover } from "./popover";

export type ConfirmPopoverProps = Look & {
  /** What opens it: one element that can be pressed, such as a Button. */
  children?: ReactElement;
  /** The question. */
  title?: ReactNode;
  /** What happens then, in a line or two. */
  description?: ReactNode;
  /** What the button that goes on says. Name what it does. */
  confirmLabel?: string;
  /** What the button that goes back says. */
  cancelLabel?: string;
  /** For something that removes. The button turns red. */
  danger?: boolean;
  /** Runs when someone confirms. With a promise it waits, and says so when that fails. */
  onConfirm?: () => void | Promise<unknown>;
  /** What it says when the promise fails. */
  failedLabel?: string;
  /** The side it opens on, when there is room. */
  side?: "top" | "bottom";
  /** The edge it lines up with. */
  align?: "start" | "center" | "end";
  /** Whether it is open, when you keep that yourself. */
  open?: boolean;
  /** Whether it is open at the start. */
  defaultOpen?: boolean;
  /** Runs when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Your own classes for the panel. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

function Answer({
  description,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  failedLabel,
  looks,
  close,
}: Pick<ConfirmPopoverProps, "description" | "danger" | "onConfirm"> & {
  confirmLabel: string;
  cancelLabel: string;
  failedLabel: string;
  looks: Look;
  close: () => void;
}) {
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  async function go() {
    const answer = onConfirm?.();
    if (!(answer instanceof Promise)) return close();
    setState("busy");
    try {
      await answer;
      close();
    } catch {
      setState("failed");
    }
  }
  return (
    <>
      {description && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{description}</p>}
      <p role="status" className="text-[0.8125rem] text-(--btn-red) not-empty:mt-2">
        {state === "failed" ? failedLabel : ""}
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button {...looks} size="small" variant="quiet" disabled={state === "busy"} onClick={close}>
          {cancelLabel}
        </Button>
        <Button {...looks} size="small" danger={danger} busy={state === "busy"} onClick={go}>
          {confirmLabel}
        </Button>
      </div>
    </>
  );
}

export function ConfirmPopover({
  children,
  title = "Are you sure?",
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  failedLabel = "That did not work. Try again.",
  side,
  align = "end",
  className,
  accent,
  theme,
  motion,
  corners,
  ...props
}: ConfirmPopoverProps) {
  const looks = { accent, theme, motion, corners };
  return (
    <Popover
      {...props}
      {...looks}
      title={title}
      side={side}
      align={align}
      className={className ?? "w-64"}
      content={(close) => (
        <Answer {...{ description, confirmLabel, cancelLabel, danger, onConfirm, failedLabel, looks, close }} />
      )}
    >
      {children ?? (
        <Button {...looks} variant="soft" danger={danger}>
          {confirmLabel}
        </Button>
      )}
    </Popover>
  );
}
