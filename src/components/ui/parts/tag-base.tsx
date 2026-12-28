"use client";

import {
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { autofill } from "@/lib/autofill";
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import { hueOf, lineInside, useStill } from "./button-parts";
import { Field, join, typed } from "./field-parts";
import type { FieldBaseProps } from "./field-props";
import { CloseIcon } from "./signs";

export type TagBaseProps = Omit<ComponentProps<"input">, "size" | "type" | "value" | "defaultValue"> &
  Omit<FieldBaseProps, "count" | "labelAt" | "onValueChange"> & {
    /** The tags, when you keep them yourself. */
    value?: string[];
    /** The tags at the start. */
    defaultValue?: string[];
    /** Runs when one is added or taken away. */
    onValueChange?: (value: string[]) => void;
    /** The most there can be. */
    max?: number;
    /** Says what is wrong with a new one, or nothing when it is fine. */
    check?: (tag: string) => string | undefined;
  };

const NONE: string[] = [];

export type TagTools = {
  tags: string[];
  text: string;
  setText: (text: string) => void;
  add: (...words: string[]) => boolean;
  change: (tags: string[]) => void;
};

/** Words that turn into tags. */
export function TagBase({
  value,
  defaultValue = NONE,
  onValueChange,
  max,
  check,
  label,
  hint,
  error,
  variant,
  size,
  errorMotion,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  name,
  disabled,
  placeholder = "Add one, then Enter",
  ref,
  onKeys,
  draw,
  below,
  ...props
}: TagBaseProps & {
  /** Answers yes when it took the key. */
  onKeys?: (event: KeyboardEvent<HTMLInputElement>, tools: TagTools) => boolean;
  /** Draws the words of a tag. */
  draw?: (tag: string, index: number, tools: TagTools) => ReactNode;
  below?: (tools: TagTools) => ReactNode;
}) {
  const own = useId();
  const base = id ?? own;
  const [tags, setTags] = useKept(value, defaultValue, onValueChange);
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState<string>();
  const [said, setSaid] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useReflow(list, !useStill(motion), { ghosts: true });
  const full = max !== undefined && tags.length >= max;

  const change = (next: string[]) => setTags(next);
  const add = (...words: string[]) => {
    const next = [...tags];
    let problem: string | undefined;
    for (const word of words.map((each) => each.trim()).filter(Boolean)) {
      if (max !== undefined && next.length >= max) problem = `That is all: ${max} at most.`;
      else if (next.some((tag) => tag.toLowerCase() === word.toLowerCase())) problem = `${word} is there already.`;
      else {
        const not = check?.(word);
        if (not) problem = not;
        else next.push(word);
      }
    }
    setWrong(problem);
    const added = next.length > tags.length;
    if (added) {
      change(next);
      setText("");
      setSaid(`${next.slice(tags.length).join(", ")} added`);
    }
    return added;
  };
  const remove = (index: number) => {
    setSaid(`${tags[index]} removed`);
    change(tags.filter((_, at) => at !== index));
    setWrong(undefined);
    input.current?.focus();
  };
  const tools: TagTools = { tags, text, setText, add, change };

  function keys(event: KeyboardEvent<HTMLInputElement>) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || onKeys?.(event, tools)) return;
    if ((event.key === "Enter" || event.key === ",") && text.trim()) {
      event.preventDefault();
      add(text);
    } else if (event.key === ",") event.preventDefault();
    else if (event.key === "Backspace" && text === "" && tags.length) remove(tags.length - 1);
  }
  return (
    <>
      <Field
        id={base}
        text={text}
        tall
        off={disabled}
        given={{
          label,
          hint: hint ?? (max === undefined ? undefined : `${tags.length} of ${max}`),
          error: error || wrong,
          variant,
          size,
          errorMotion,
          accent,
          theme,
          motion,
          corners,
          className,
          style,
        }}
      >
        <ul
          ref={list}
          aria-label={label ? `${label}, added` : "Added"}
          className="relative m-0 flex min-h-[calc(var(--btn)-2px)] list-none flex-wrap items-center gap-1 p-1"
        >
          {tags.map((tag, index) => (
            <li
              key={tag}
              data-flow={tag}
              className="inline-flex h-[calc(var(--btn)-0.625rem)] max-w-full items-center rounded-[min(0.4375rem,var(--btn-corner))] ps-2 text-[0.93em]"
              style={{
                background: `color-mix(in oklab, ${hueOf(tag)} 15%, transparent)`,
                color: `color-mix(in oklab, ${hueOf(tag)} 80%, var(--btn-text))`,
              }}
            >
              {draw?.(tag, index, tools) ?? <span className="truncate">{tag}</span>}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                disabled={disabled}
                onClick={() => remove(index)}
                className={cn(
                  "grid h-full w-6 shrink-0 cursor-pointer place-items-center rounded-[inherit] text-(--btn-muted) hover:text-(--btn-tone)",
                  lineInside,
                )}
              >
                <CloseIcon aria-hidden size="0.75rem" />
              </button>
            </li>
          ))}
          <li data-flow="" className="min-w-28 flex-1 px-1.5">
            <input
              {...autofill(props.autoComplete)}
              {...props}
              ref={join(input, ref)}
              id={base}
              type="text"
              value={text}
              disabled={disabled}
              readOnly={full || props.readOnly}
              placeholder={full ? "" : placeholder}
              aria-invalid={Boolean(error || wrong) || undefined}
              aria-describedby={`${base}-note`}
              onChange={(event) => {
                props.onChange?.(event);
                setText(event.target.value);
                setWrong(undefined);
              }}
              onKeyDown={keys}
              onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
                props.onPaste?.(event);
                const words = event.clipboardData.getData("text").split(/[,\n\t]/);
                if (event.defaultPrevented || words.length < 2) return;
                event.preventDefault();
                add(...words);
              }}
              className={cn(typed, "h-[calc(var(--btn)-0.625rem)]")}
            />
          </li>
        </ul>
      </Field>
      {below?.(tools)}
      {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
      <span data-kazi="" role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
