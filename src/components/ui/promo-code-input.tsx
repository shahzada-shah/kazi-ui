"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { InputGroup } from "./input-group";
import { edged, sizes } from "./parts/button-parts";
import type { ButtonSize } from "./parts/button-props";
import { fieldButton } from "./parts/field-parts";
import { CheckIcon, CloseIcon, TagIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type AppliedCode = { code: string; /** What it does, such as "20% off". */ detail?: ReactNode };

export type PromoCodeInputProps = Look & {
  /** Checks a code. Return what it does, or throw an Error with what is wrong. It can be a promise. */
  onApply?: (code: string) => ReactNode | void | Promise<ReactNode | void>;
  /** Runs when the code is taken away again. */
  onRemove?: (code: string) => void;
  /** The code that counts, when you keep it yourself. Nothing is `null`. */
  value?: AppliedCode | null;
  /** The code that counts at the start. */
  defaultValue?: AppliedCode | null;
  /** What goes in it. */
  label?: string;
  /** A line of help. */
  hint?: ReactNode;
  /** The words the empty field shows. */
  placeholder?: string;
  /** What the button says. */
  applyLabel?: string;
  /** What it says when a code does not work, and nothing better was given. */
  wrongLabel?: string;
  /** What the cross is called, for screen readers. */
  removeLabel?: string;
  /** How large it is. */
  size?: ButtonSize;
  /** Dims it and takes no input. */
  disabled?: boolean;
  /** Your own classes. They win over the built-in ones. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

export function PromoCodeInput({
  onApply,
  onRemove,
  value,
  defaultValue = null,
  label = "Promo code",
  hint,
  placeholder = "Enter a code",
  applyLabel = "Apply",
  wrongLabel = "This code does not work.",
  removeLabel = "Remove the code",
  size = "medium",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
}: PromoCodeInputProps) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useState(defaultValue);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState<string>();
  const [said, setSaid] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const applied = value === undefined ? kept : value;

  async function apply(event?: FormEvent | KeyboardEvent) {
    event?.preventDefault();
    const code = text.trim();
    if (!code || busy) return;
    setWrong(undefined);
    setBusy(true);
    try {
      const detail = (await onApply?.(code)) ?? undefined;
      setKept({ code, detail });
      setText("");
      setSaid(`${code} applied`);
      // The field is gone, so the focus goes to what came in its place.
      requestAnimationFrame(() => box.current?.querySelector("button")?.focus());
    } catch (problem) {
      setWrong((problem instanceof Error && problem.message) || wrongLabel);
      box.current?.querySelector("input")?.select();
    }
    setBusy(false);
  }
  return (
    <div ref={box} {...dress({ ...looks, className, style }, "w-full min-w-0 text-start")}>
      {applied ? (
        <div className={sizes[size]}>
          <p id={id} className="mb-2 text-[0.93em] leading-none font-medium tracking-[-0.005em]">
            {label}
          </p>
          <div
            role="group"
            aria-labelledby={id}
            className={cn(
              "flex h-(--btn) w-fit max-w-full items-center gap-2.5 rounded-(--btn-corner) ps-3 pe-3",
              edged,
              "[--fill:var(--btn-panel)]",
              disabled && "opacity-50",
            )}
          >
            <TagIcon aria-hidden size={16} className="shrink-0 text-(--btn-muted)" />
            <span className="truncate font-mono text-[0.93em] tracking-tight">{applied.code}</span>
            {applied.detail && (
              <span className="flex shrink-0 items-center gap-1 text-[0.93em] text-(--btn-green)">
                <CheckIcon aria-hidden size={14} />
                {applied.detail}
              </span>
            )}
            <button
              type="button"
              disabled={disabled}
              aria-label={removeLabel}
              onClick={() => {
                setKept(null);
                setSaid(`${applied.code} removed`);
                onRemove?.(applied.code);
                requestAnimationFrame(() => box.current?.querySelector("input")?.focus());
              }}
              className={fieldButton}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>
      ) : (
        <InputGroup
          {...looks}
          label={label}
          hint={hint}
          error={wrong}
          size={size}
          disabled={disabled}
          value={text}
          onValueChange={(next) => {
            setText(next);
            setWrong(undefined);
          }}
          onKeyDown={(event) => event.key === "Enter" && void apply(event)}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="[&_input]:font-mono [&_input]:tracking-tight [&_input]:placeholder:font-sans"
          end={
            <Button
              {...looks}
              size="small"
              variant="soft"
              busy={busy}
              disabled={disabled || !text.trim()}
              onClick={() => void apply()}
            >
              {applyLabel}
            </Button>
          }
        />
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
