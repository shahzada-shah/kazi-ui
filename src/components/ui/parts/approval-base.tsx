"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { Button } from "../button";
import { fact } from "./button-parts";
import { BanIcon, CheckIcon } from "./signs";
import { dress, panel } from "./dress";

export type ApprovalBaseProps = Omit<ComponentProps<"div">, "children" | "title" | "defaultValue"> &
  Look & {
    /** What is asked. */
    title?: ReactNode;
    /** What it is about. */
    children?: ReactNode;
    /** Exactly what would run, such as a command. */
    command?: string;
    /** Asks to be allowed something, or asks a question with a yes and a no. */
    kind?: "permission" | "question";
    /** The answer, when you keep it yourself. */
    value?: string | null;
    /** The answer at the start. */
    defaultValue?: string | null;
    /** Runs with `"allow"` or `"deny"`. */
    onAnswer?: (answer: string) => void;
    /** What the buttons say. */
    allowLabel?: string;
    /** What the button that says no says. */
    denyLabel?: string;
    /** Says the answer once there is one. */
    answerLabel?: (answer: string) => string;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const texts = {
  permission: { allow: "Allow", deny: "Deny", allowed: "Allowed", denied: "Denied" },
  question: { allow: "Yes", deny: "No", allowed: "Answered: Yes", denied: "Answered: No" },
};

export function ApprovalBase({
  title = "Is this okay?",
  children,
  command,
  kind = "permission",
  value,
  defaultValue = null,
  onAnswer,
  allowLabel,
  denyLabel,
  answerLabel,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  body,
  ...props
}: ApprovalBaseProps & {
  /** Takes the place of the two buttons. */
  body?: (answer: (answer: string) => void) => ReactNode;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [given, setGiven] = useKept<string | null>(value, defaultValue, (next) => next !== null && onAnswer?.(next));
  const text = texts[kind];
  const said =
    given === null
      ? ""
      : (answerLabel?.(given) ??
        (given === "allow"
          ? allowLabel
            ? `Answered: ${allowLabel}`
            : text.allowed
          : given === "deny"
            ? denyLabel
              ? `Answered: ${denyLabel}`
              : text.denied
            : `Answered: ${given}`));
  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      {...dress({ ...looks, className, style }, "w-full min-w-0 p-4 text-start text-sm", panel)}
    >
      <p id={`${id}-title`} className="font-medium text-pretty">
        {title}
      </p>
      {children && <div className="mt-1 text-pretty text-(--btn-muted)">{children}</div>}
      {command && (
        <pre
          className={cn(
            "mt-3 overflow-x-auto rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-well) px-3 py-2 whitespace-pre-wrap wrap-anywhere",
            fact,
            "text-[0.8125rem]",
          )}
        >
          {command}
        </pre>
      )}
      {given === null && (
        <div className="mt-4">
          {body?.(setGiven) ?? (
            <div className="flex flex-wrap gap-2">
              <Button {...looks} size="small" disabled={disabled} onClick={() => setGiven("allow")}>
                {allowLabel ?? text.allow}
              </Button>
              <Button {...looks} size="small" variant="soft" disabled={disabled} onClick={() => setGiven("deny")}>
                {denyLabel ?? text.deny}
              </Button>
            </div>
          )}
        </div>
      )}
      <p role="status" className={cn("flex items-center gap-1.5 text-[0.8125rem] font-medium", said && "mt-3")}>
        {said &&
          (given === "deny" ? (
            <BanIcon size={14} className="shrink-0 text-(--btn-muted)" />
          ) : (
            <CheckIcon size={14} weight="bold" className="shrink-0 text-(--btn-tone)" />
          ))}
        {said && <span className="min-w-0 wrap-anywhere">{said}</span>}
      </p>
    </div>
  );
}
