"use client";

import { useId, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { DismissButton, useOverlay } from "react-aria";
import { autofill } from "@/lib/autofill";
import { useFloating } from "@/hooks/use-floating";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { dateOf } from "../calendar-dates";
import { CalendarIcon, cardStyle, colors, daySize, plainButton } from "./calendar-parts";
import type { CalendarBaseProps, CalendarLabels } from "./calendar-props";
import type { CalendarPicker } from "./use-calendar";

type ShellProps<Value> = {
  picker: CalendarPicker<Value>;
  shape: "card" | "plain" | "field";
  words: CalendarLabels;
  /** Whether the text in a field can only be read. */
  readOnly?: boolean;
  given: Pick<
    CalendarBaseProps,
    | "size"
    | "weekNumbers"
    | "label"
    | "placeholder"
    | "name"
    | "accent"
    | "theme"
    | "motion"
    | "corners"
    | "className"
    | "style"
    | "id"
  >;
  children: ReactNode;
} & Omit<ComponentProps<"div">, "children">;

/** What is around a calendar: its look, its value for a form, and the field that opens it. */
export function CalendarShell<Value>({
  picker,
  shape,
  words,
  readOnly,
  given: {
    size = "medium",
    weekNumbers,
    label,
    placeholder,
    name,
    accent,
    theme,
    motion,
    corners,
    className,
    style,
    id,
  },
  children,
  ...props
}: ShellProps<Value>) {
  const { rules, saved, disabled } = picker;
  const attributes = look({ accent, theme, motion, corners });
  const field = shape === "field";
  return (
    <div
      role="group"
      aria-label={field ? undefined : label}
      id={field ? undefined : id}
      {...attributes}
      inert={disabled}
      className={cn(
        "text-start text-(--cal-text) tabular-nums",
        field ? "w-full max-w-72 text-sm" : cn("w-fit max-w-full", shape === "card" && cardStyle),
        daySize[size],
        disabled && "opacity-50",
        className,
      )}
      style={
        {
          ...colors(Boolean(theme), Boolean(accent)),
          "--lead": weekNumbers ? "1.75rem" : "0px",
          ...attributes.style,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {field ? <Field {...{ picker, words, readOnly, label, placeholder, id }}>{children}</Field> : children}
      {name && <input type="hidden" name={name} value={rules.send(saved)} />}
    </div>
  );
}

/** A date to type, with the calendar under it. */
function Field<Value>({
  picker: {
    rules,
    saved,
    picked,
    today,
    still,
    typed,
    setTyped,
    preview,
    commit,
    change,
    clear,
    open,
    reveal,
    close,
    input: inputRef,
    panel: panelRef,
    disabled,
    ready,
  },
  words,
  readOnly,
  label,
  placeholder,
  id,
  children,
}: { id?: string; label?: string; placeholder?: string } & Pick<
  ShellProps<Value>,
  "picker" | "words" | "readOnly" | "children"
>) {
  const box = useRef<HTMLDivElement>(null);
  const own = useId();
  useFloating(panelRef, open, { from: () => box.current?.getBoundingClientRect(), onLost: () => close() });
  const { overlayProps } = useOverlay(
    {
      isOpen: open,
      onClose: () => close(true),
      isDismissable: true,
      shouldCloseOnBlur: true,
      shouldCloseOnInteractOutside: (element) => !box.current?.contains(element),
    },
    panelRef,
  );
  const title = label ?? placeholder ?? words.open;

  /** The number in the icon. Its button says it too, for people who ask for what they see. */
  const shown = ready && today ? dateOf(picked[0] ?? today) : undefined;

  return (
    <>
      {label && (
        <label htmlFor={id ?? own} className="mb-1.5 block w-fit font-medium">
          {label}
        </label>
      )}
      <div
        ref={box}
        className={cn(
          "group/field flex h-10 items-center gap-2 rounded-(--cal-corner-field) border border-(--cal-line-strong) bg-(--cal-panel) ps-3 pe-1 transition-colors duration-150 focus-within:border-(--cal-muted) hover:border-(--cal-muted)",
          open && "border-(--cal-muted)",
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={[words.open, shown].filter(Boolean).join(", ")}
          onClick={() => {
            if (open) return close();
            reveal();
            inputRef.current?.focus({ preventScroll: true });
          }}
          className="text-(--cal-muted) outline-none"
        >
          <CalendarIcon day={shown} />
        </button>
        <input
          {...autofill()}
          ref={inputRef}
          id={id ?? own}
          type="text"
          spellCheck={false}
          role="combobox"
          aria-haspopup="dialog"
          aria-controls={`${own}-panel`}
          aria-expanded={open}
          aria-invalid={Boolean(typed?.trim()) && !preview}
          aria-label={label ? undefined : title}
          readOnly={readOnly}
          disabled={disabled}
          placeholder={placeholder}
          value={typed ?? rules.say(saved)}
          onClick={reveal}
          onChange={(event) => {
            reveal();
            setTyped(event.target.value);
          }}
          onBlur={(event) => {
            const to = event.relatedTarget;
            if (panelRef.current?.contains(to) || box.current?.contains(to)) return;
            commit(true);
            // Leaving the window is not leaving the field.
            if (to) close();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (typed !== null || open)) {
              event.preventDefault();
              if (typed === null) close();
              else if (!commit() && !still)
                box.current?.animate(
                  { translate: ["0", "-5px", "4px", "-2px", "0"] },
                  { duration: 260, easing: "ease-out" },
                );
            }
            if (event.key === "Escape" && (open || typed !== null)) {
              event.stopPropagation();
              setTyped(null);
              close();
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              reveal();
              if (preview) change(preview);
              requestAnimationFrame(() =>
                panelRef.current
                  ?.querySelector<HTMLElement>('[data-page="now"] [data-day][tabindex="0"]')
                  ?.focus({ preventScroll: true }),
              );
            }
          }}
          className="h-full min-w-0 flex-1 truncate bg-transparent outline-none placeholder:text-(--cal-muted) pointer-coarse:text-base"
        />
        {(rules.isDone(saved) || typed) && (
          <button
            type="button"
            aria-label={words.clear}
            onClick={() => {
              clear();
              inputRef.current?.focus({ preventScroll: true });
            }}
            className={cn(
              plainButton,
              "size-7.5 text-(--cal-muted) opacity-0 group-focus-within/field:opacity-100 group-hover/field:opacity-100 hover:text-(--cal-text) focus-visible:opacity-100 pointer-coarse:opacity-100",
            )}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden
              className="size-3.5"
            >
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
        )}
      </div>
      <div
        {...overlayProps}
        ref={panelRef}
        id={`${own}-panel`}
        popover="manual"
        role="dialog"
        aria-label={title}
        className={cn(
          cardStyle,
          "fixed inset-auto m-0 max-h-(--room) max-w-[calc(100vw-1rem)] overflow-y-auto text-sm text-(--cal-text) [scrollbar-width:none]",
          !still &&
            "-translate-y-1 scale-[0.98] opacity-0 transition-[opacity,translate,scale,display,overlay] transition-discrete duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] open:translate-y-0 open:scale-100 open:opacity-100 starting:open:-translate-y-1 starting:open:scale-[0.98] starting:open:opacity-0",
        )}
      >
        {children}
        {/* A way out for a screen reader on a phone, which has no Escape. */}
        <DismissButton onDismiss={() => close(true)} />
      </div>
    </>
  );
}
