"use client";

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { autofill } from "@/lib/autofill";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { typed } from "./field-parts";
import { EditIcon } from "./signs";
import { dress } from "./dress";

export type InlineEditBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> &
  Look & {
    /** What it is, for screen readers, such as "Name of the project". */
    label?: string;
    /** The words, when you keep them yourself. */
    value?: string;
    /** The words at the start. */
    defaultValue?: string;
    /** Runs with the new words once they are saved. */
    onValueChange?: (value: string) => void;
    /** What it says while it is empty. */
    placeholder?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** Says what is wrong with new words, or nothing when they are fine. */
    check?: (value: string) => string | undefined;
    /** What a screen reader says after it is saved. */
    savedLabel?: string;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
    /** The name of the value in a form. */
    name?: string;
  };

const sizes = {
  small: "text-[0.8125rem] [--tall:1.75rem]",
  medium: "text-sm [--tall:2rem]",
  large: "text-xl font-semibold tracking-[-0.015em] [--tall:2.5rem]",
};
const box = "w-full rounded-[min(0.5rem,var(--btn-corner))] border px-2 leading-snug";

export function InlineEditBase({
  label = "Text",
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Add some words",
  size = "medium",
  check,
  savedLabel = "Saved",
  disabled = false,
  name,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  lines,
  save,
  busy = false,
  side,
  ...props
}: InlineEditBaseProps & {
  /** Edits on several lines, at least this many. */
  lines?: number;
  /** Takes the new words, in place of keeping them. */
  save?: (value: string) => void;
  /** Takes no input while it saves. */
  busy?: boolean;
  /** Shown after the words. */
  side?: ReactNode;
}) {
  const [kept, setKept] = useState(defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const [wrong, setWrong] = useState<string>();
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // A field that is taken away loses the focus too, and must not save then.
  const live = useRef(false);
  const now = value ?? kept;
  const editing = draft !== null;
  useEffect(() => {
    live.current = editing;
    if (!editing) return;
    field.current?.focus();
    field.current?.select();
  }, [editing]);

  const leave = (back: boolean) => {
    live.current = false;
    setDraft(null);
    setWrong(undefined);
    if (back) requestAnimationFrame(() => button.current?.focus());
  };
  const finish = (back: boolean) => {
    if (draft === null || !live.current) return;
    const next = draft.trim();
    if (next === now) return leave(back);
    const problem = check?.(next);
    if (problem) return setWrong(problem);
    leave(back);
    if (save) return save(next);
    setKept(next);
    onValueChange?.(next);
    setSaid(`${savedLabel}: ${next || placeholder}`);
  };
  const shared = {
    ...autofill(),
    "aria-label": label,
    "aria-invalid": Boolean(wrong) || undefined,
    value: draft ?? "",
    placeholder,
    onChange: (event: { target: { value: string } }) => {
      setDraft(event.target.value);
      setWrong(undefined);
    },
    onBlur: () => finish(false),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === "Escape") {
        event.stopPropagation();
        event.preventDefault();
        leave(true);
      }
      // On several lines Enter starts a new one.
      if (event.key === "Enter" && (!lines || event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        finish(true);
      }
    },
  };
  const shape = cn(typed, box, "border-(--btn-faint) bg-(--btn-well)", wrong && "border-(--btn-red)");
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "min-w-0 text-start",
        sizes[size],
        disabled && "opacity-50",
      )}
    >
      {editing ? (
        lines ? (
          <textarea
            {...shared}
            ref={field}
            rows={Math.max(lines, (draft ?? "").split("\n").length)}
            className={cn(shape, "block resize-none py-1.5")}
          />
        ) : (
          <input {...shared} ref={field} type="text" className={cn(shape, "h-(--tall)")} />
        )
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled || busy}
          aria-label={`${label}: ${now || placeholder}. Edit`}
          onClick={() => setDraft(now)}
          className={cn(
            box,
            "group flex min-h-(--tall) cursor-text items-center gap-2 border-transparent py-1 text-start hover:bg-(--btn-soft) disabled:cursor-default disabled:hover:bg-transparent",
            line,
            busy && "text-(--btn-muted)",
          )}
        >
          <span className={cn("min-w-0 wrap-anywhere", lines && "whitespace-pre-wrap", !now && "text-(--btn-muted)")}>
            {now || placeholder}
          </span>
          {side ??
            (!disabled && (
              <EditIcon
                aria-hidden
                className="size-[1em] shrink-0 text-(--btn-muted) opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
              />
            ))}
        </button>
      )}
      {wrong && (
        <p
          role="alert"
          className="px-2 pt-1.5 text-[0.8125rem] leading-snug font-normal tracking-normal text-(--btn-red)"
        >
          {wrong}
        </p>
      )}
      {name && <input type="hidden" name={name} value={now} />}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
