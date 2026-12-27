"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { line } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { dress } from "./parts/dress";

export type PromptSuggestion = {
  /** What the chip says. */
  label: string;
  /** What is written, when that is more than the label. */
  text?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SuggestionChipsProps = Omit<ComponentProps<"div">, "children" | "onSelect"> &
  Look & {
    /** What people can start with. */
    suggestions?: readonly (string | PromptSuggestion)[];
    /** The id of a Prompt Composer or a field. The words are written there, and the cursor goes behind them. */
    into?: string;
    /** Runs with the words. */
    onSelect?: (text: string) => void;
    /** What they are, for screen readers. */
    label?: string;
    /** How large they are. */
    size?: ButtonSize;
    /** On a narrow screen they go on in the next line, or in one line that can be moved. */
    wrap?: boolean;
    /** Off, such as while an answer is on its way. */
    disabled?: boolean;
  };

const NONE: readonly PromptSuggestion[] = [];
const heights = {
  small: "min-h-8 px-3 text-[0.8125rem]",
  medium: "min-h-9 px-3.5 text-sm",
  large: "min-h-10 px-4 text-[0.9375rem]",
};

/** Writes in a field the way a person would, so the app hears of it. */
function write(id: string, words: string) {
  const box = document.getElementById(id);
  const field = box?.matches("textarea, input") ? box : box?.querySelector("textarea, input");
  if (!(field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement)) return;
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!.call(field, words);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.focus();
  field.setSelectionRange(words.length, words.length);
}

export function SuggestionChips({
  suggestions = NONE,
  into,
  onSelect,
  label = "Suggestions",
  size = "medium",
  wrap = true,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: SuggestionChipsProps) {
  // Tab stops once, on the one people were at.
  const [at, setAt] = useState(0);
  const items = suggestions.map((each) =>
    typeof each === "string" ? { label: each, text: undefined, icon: undefined, disabled: false } : each,
  );
  const first = Math.min(at, items.length - 1);
  return (
    <div
      role="toolbar"
      aria-label={label}
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (!event.defaultPrevented) rove(event);
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full min-w-0 gap-2",
        wrap ? "flex-wrap" : "overflow-x-auto p-px [scrollbar-width:none]",
      )}
    >
      {items.map((item, index) => (
        <button
          key={item.label}
          type="button"
          data-item={item.label}
          tabIndex={index === first ? 0 : -1}
          disabled={disabled || item.disabled}
          onFocus={() => setAt(index)}
          onClick={() => {
            const words = item.text ?? item.label;
            if (into) write(into, words);
            onSelect?.(words);
          }}
          className={cn(
            "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-[min(1.25rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) py-1.5 text-start leading-snug font-medium transition-colors duration-150 hover:bg-(--btn-soft) active:bg-(--btn-soft-hover) disabled:cursor-default disabled:opacity-50 disabled:hover:bg-(--btn-panel)",
            !wrap && "shrink-0",
            heights[size],
            line,
          )}
        >
          {item.icon && (
            <span aria-hidden className="flex shrink-0 text-(--btn-muted)">
              {item.icon}
            </span>
          )}
          <span className="min-w-0">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
