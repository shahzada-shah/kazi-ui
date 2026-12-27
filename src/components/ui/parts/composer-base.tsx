"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import type { Look } from "@/lib/look";
import { useKept } from "@/hooks/use-kept";
import { Button } from "../button";
import { Textarea } from "../textarea";
import type { ButtonSize } from "./button-props";
import { ArrowUpIcon, StopIcon } from "./signs";
import { dress } from "./dress";

export type ComposerBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What is written, when you keep it yourself. */
    value?: string;
    /** What is written at the start. */
    defaultValue?: string;
    /** Called with the text, as it is typed. */
    onValueChange?: (value: string) => void;
    /** Runs with the words, on Enter or with the button. The field is empty after that. */
    onSend?: (value: string) => void;
    /** An answer is on its way. The button then stops it. */
    running?: boolean;
    /** Runs when someone stops it. */
    onStop?: () => void;
    /** Buttons at the start of the row under the words. */
    actions?: ReactNode;
    /** What the field is, for screen readers. */
    label?: string;
    /** What the empty field says. */
    placeholder?: string;
    /** A line under it. */
    hint?: ReactNode;
    /** How many lines it grows to before it scrolls. */
    maxRows?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
    /** What the buttons are called. */
    sendLabel?: string;
    /** What the button that stops the answer is called. */
    stopLabel?: string;
  };

export function ComposerBase({
  value,
  defaultValue = "",
  onValueChange,
  onSend,
  running = false,
  onStop,
  actions,
  label = "Message",
  placeholder = "Ask anything",
  hint,
  maxRows = 8,
  size = "medium",
  disabled = false,
  sendLabel = "Send",
  stopLabel = "Stop",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  above,
  tools,
  more = false,
  ...props
}: ComposerBaseProps & {
  /** Stands over the field. */
  above?: ReactNode;
  /** Stands in the row, after your own buttons. */
  tools?: ReactNode;
  /** There is something to send besides the words. */
  more?: boolean;
}) {
  const looks = { accent, theme, motion, corners };
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useKept(value, defaultValue, onValueChange);
  const ready = !disabled && !running && (text.trim() !== "" || more);
  const send = () => {
    if (!ready) return;
    onSend?.(text.trim());
    setText("");
    field.current?.focus();
  };
  return (
    <div {...props} {...dress({ ...looks, className, style }, "grid w-full min-w-0 gap-2 text-start text-sm")}>
      {above}
      <Textarea
        {...looks}
        ref={field}
        aria-label={label}
        placeholder={placeholder}
        hint={hint}
        size={size}
        rows={1}
        maxRows={maxRows}
        disabled={disabled}
        value={text}
        onValueChange={setText}
        onKeyDown={(event) => {
          // Enter also ends a word in Japanese, Chinese and Korean, and that one does not send.
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        bar={
          <>
            {actions}
            {tools}
            <span className="ms-auto flex">
              {running ? (
                <Button
                  {...looks}
                  size="small"
                  icon={<StopIcon variant="solid" />}
                  aria-label={stopLabel}
                  onClick={() => {
                    onStop?.();
                    field.current?.focus();
                  }}
                />
              ) : (
                <Button
                  {...looks}
                  size="small"
                  icon={<ArrowUpIcon />}
                  aria-label={sendLabel}
                  disabled={!ready}
                  onClick={send}
                />
              )}
            </span>
          </>
        }
      />
    </div>
  );
}
