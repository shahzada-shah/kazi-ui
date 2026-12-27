"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { line, useStill } from "./parts/button-parts";
import { CopyButton } from "./parts/copy-button";
import { dress, panel } from "./parts/dress";
import { Reveal } from "./parts/reveal";
import { ChevronDownIcon, RefreshIcon, WarningIcon } from "./parts/signs";
import { useAsk } from "./parts/setting-parts";
import { Textarea } from "./textarea";

export type ErrorRetryProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** What did not work, in a few words. */
    title?: ReactNode;
    /** What people can do about it. */
    children?: ReactNode;
    /** What they wrote, so nothing is lost. */
    input?: string;
    /** The same at the start, when you do not keep it. People can change it. */
    defaultInput?: string;
    /** Runs when they change what they wrote. */
    onInputChange?: (input: string) => void;
    /** What stands over what they wrote. */
    inputLabel?: string;
    /** The exact words of the error, folded away. */
    details?: string;
    /** Tries it once more, with what they wrote. Give back a promise, and it waits. */
    onRetry?: (input: string) => unknown;
    /** Something else to do, such as a Button that sends a report. */
    actions?: ReactNode;
    /** A panel with a line around it, or only what is in it. */
    variant?: "card" | "plain";
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  retry: "Try again",
  details: "Details",
  copy: "Copy the details",
  again: "It did not work this time either.",
};

export function ErrorRetry({
  title = "Something went wrong",
  children,
  input,
  defaultInput = "",
  onInputChange,
  inputLabel = "What you wrote",
  details,
  onRetry,
  actions,
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ErrorRetryProps) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [text, setText] = useKept(input, defaultInput, onInputChange);
  const [open, setOpen] = useState(false);
  const { busy, failed, ask } = useAsk();
  const writes = input !== undefined || defaultInput !== "";
  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && cn(panel, "p-4"),
        "w-full min-w-0 text-start text-sm",
      )}
    >
      <div className="flex gap-3">
        <WarningIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-(--btn-red)" />
        <div className="min-w-0 flex-1">
          <div role="alert">
            <p id={`${id}-title`} className="font-medium">
              {title}
            </p>
            {children && <div className="mt-0.5 leading-relaxed text-pretty text-(--btn-muted)">{children}</div>}
            {failed && <p className="mt-0.5 text-(--btn-red)">{say.again}</p>}
          </div>
          {writes && (
            <Textarea
              {...looks}
              size="small"
              className="mt-3"
              label={inputLabel}
              value={text}
              onValueChange={setText}
              disabled={busy}
            />
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {onRetry && (
              <Button
                {...looks}
                size="small"
                icon={<RefreshIcon />}
                busy={busy}
                onClick={() => ask(() => onRetry(text))}
              >
                {say.retry}
              </Button>
            )}
            {actions}
            {details && (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-details`}
                onClick={() => setOpen(!open)}
                className={cn(
                  "flex h-8 cursor-pointer items-center gap-1.5 rounded-[min(0.5rem,var(--btn-corner))] px-2 text-[0.8125rem] font-medium text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-tone)",
                  line,
                )}
              >
                {say.details}
                <ChevronDownIcon
                  aria-hidden
                  className={cn("size-3.5", !still && "transition-[rotate] duration-200", open && "rotate-180")}
                />
              </button>
            )}
          </div>
          {details && (
            <Reveal id={`${id}-details`} open={open} still={still}>
              <div className="relative mt-3 rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-well)">
                <pre
                  tabIndex={open ? 0 : undefined}
                  aria-label={say.details}
                  className={cn(
                    "m-0 max-h-48 overflow-auto rounded-[inherit] py-2.5 ps-3 pe-10 font-mono text-[0.75rem] leading-5 whitespace-pre-wrap wrap-anywhere",
                    line,
                  )}
                >
                  {details}
                </pre>
                <span className="absolute end-1 top-1">
                  <CopyButton {...looks} value={details} label={say.copy} />
                </span>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </div>
  );
}
