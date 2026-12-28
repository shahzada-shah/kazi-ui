"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useRef, useState, type ComponentProps, type FocusEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { join } from "./field-parts";
import { line } from "./button-parts";
import { WarningIcon } from "./signs";
import { dress } from "./dress";

export type FormErrors = Record<string, string | undefined>;

export type FormBaseProps = Omit<ComponentProps<"form">, "children"> &
  Look & {
    /** The fields. As a function it gets what is wrong, by the name of the field. */
    children?: ReactNode | ((errors: FormErrors) => ReactNode);
    /** Says what is wrong by the name of the field, on top of what each field asks for itself. */
    check?: (data: FormData) => FormErrors | undefined;
    /** Runs with everything in it, once nothing is wrong. */
    onSend?: (data: FormData) => void;
    /** What the list at the top is called. */
    summary?: (count: number) => string;
    /** The room between the fields, in steps of 4 pixels. */
    gap?: 3 | 4 | 6;
  };

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Problem = { name: string; label: string; text: string };

const gaps = { 3: "gap-3", 4: "gap-4", 6: "gap-6" };

/** What a field asks for, in our words. */
function sayWrong(field: Control) {
  const { validity: is } = field;
  const need = (name: string) => field.getAttribute(name);
  if (is.valueMissing) return "This is needed.";
  if (is.typeMismatch) return field.type === "url" ? "This is not a full address." : "This is not an email address.";
  if (is.tooShort) return `At least ${need("minlength")} characters.`;
  if (is.tooLong) return `At most ${need("maxlength")} characters.`;
  if (is.rangeUnderflow) return `${need("min")} at least.`;
  if (is.rangeOverflow) return `${need("max")} at most.`;
  return field.title || "This does not look right.";
}

const labelOf = (field: Control) => field.getAttribute("aria-label") ?? field.labels?.[0]?.textContent ?? field.name;

/** The names of what is wrong in a form, and in which words. */
export function findWrong(form: HTMLFormElement, check?: FormBaseProps["check"], only?: string): Problem[] {
  const asked = check?.(new FormData(form)) ?? {};
  const found = new Map<string, Problem>();
  for (const field of form.elements as Iterable<Element> as Iterable<Control>) {
    const name = field.name;
    if (!name || found.has(name) || (only && name !== only)) continue;
    const text = field.willValidate && !field.validity.valid ? sayWrong(field) : asked[name];
    if (text) found.set(name, { name, label: labelOf(field), text });
  }
  for (const [name, text] of Object.entries(asked))
    if (text && !found.has(name) && !only) found.set(name, { name, label: "", text });
  return [...found.values()];
}

export function FormBase({
  children,
  check,
  onSend,
  summary = (count) => (count === 1 ? "One thing to fix" : `${count} things to fix`),
  gap = 4,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  onLeave,
  busy = false,
  ...props
}: FormBaseProps & {
  /** Runs when a field is left, with what is wrong now and a way to show it. */
  onLeave?: (event: FocusEvent<HTMLFormElement>, show: (problems: Problem[]) => void, now: Problem[]) => void;
  /** Takes no input while it is sent. */
  busy?: boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [wrong, setWrong] = useState<Problem[]>([]);
  const [asked, setAsked] = useState(false);
  const goTo = (name: string) => {
    const field = form.current?.elements.namedItem(name);
    const first = field instanceof RadioNodeList ? field[0] : field;
    if (first instanceof HTMLElement) first.focus();
  };
  const errors = Object.fromEntries(wrong.map(({ name, text }) => [name, text]));
  return (
    <form
      noValidate
      {...props}
      ref={join(form, ref)}
      aria-busy={busy || undefined}
      onSubmit={(event) => {
        props.onSubmit?.(event);
        if (event.defaultPrevented) return;
        const problems = findWrong(event.currentTarget, check);
        setWrong(problems);
        setAsked(problems.length > 0);
        if (problems.length) {
          event.preventDefault();
          goTo(problems[0].name);
        } else if (onSend) {
          event.preventDefault();
          onSend(new FormData(event.currentTarget));
        }
      }}
      // What was wrong goes away as soon as it is right.
      onChange={(event) => {
        props.onChange?.(event);
        const { name } = event.target as unknown as Control;
        if (!errors[name]) return;
        const now = findWrong(event.currentTarget, check, name)[0];
        setWrong(wrong.flatMap((each) => (each.name === name ? (now ?? []) : each)));
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        onLeave?.(event, setWrong, wrong);
      }}
      onReset={(event) => {
        props.onReset?.(event);
        setWrong([]);
      }}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start")}
    >
      <fieldset disabled={busy} className={cn("m-0 grid min-w-0 border-0 p-0", gaps[gap])}>
        {asked && wrong.length > 0 && (
          <div
            role="group"
            aria-labelledby={`${id}-wrong`}
            className="flex gap-2.5 rounded-[min(0.75rem,var(--btn-corner))] border border-[color-mix(in_srgb,var(--btn-red)_36%,transparent)] p-3 text-sm leading-5"
          >
            <WarningIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-(--btn-red)" />
            <div className="min-w-0">
              <p id={`${id}-wrong`} role="alert" className="font-medium">
                {summary(wrong.length)}
              </p>
              <ul ref={onScreen} className="kazi-list m-0 mt-1 list-none p-0 text-(--btn-muted)">
                {wrong.map(({ name, label, text }) => (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => goTo(name)}
                      className={cn(
                        "cursor-pointer rounded-[0.25rem] text-start underline decoration-(--btn-faint) underline-offset-3 hover:text-(--btn-tone)",
                        line,
                      )}
                    >
                      {label ? `${label}: ${text}` : text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {typeof children === "function" ? children(errors) : children}
      </fieldset>
    </form>
  );
}
