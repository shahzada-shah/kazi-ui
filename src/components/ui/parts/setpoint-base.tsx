"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Input } from "../input";
import { fact } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";
import { useAsk } from "./setting-parts";
import { ArrowRightIcon } from "./signs";

export type SetpointBaseProps = Look & {
  /** What is set now. */
  value?: number;
  /** Runs with the new one, once someone has read it over and sent it. With a promise it waits, and says so when that fails. */
  onSend?: (value: number) => unknown;
  /** What it sets. */
  label?: string;
  /** What it is counted in, such as `°C`. */
  unit?: string;
  /** The least it can be. */
  min?: number;
  /** The most it can be. */
  max?: number;
  /** From one value to the next with the arrow keys. */
  step?: number;
  /** Writes a value. */
  format?: (value: number) => string;
  /** How large it is. */
  size?: ButtonSize;
  /** It can be seen, and not changed. */
  disabled?: boolean;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
  /** Your own classes for the outer element. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: React.CSSProperties;
};

const words = {
  review: "Review",
  send: "Send",
  back: "Go back",
  sent: "Sent",
  failed: "It was not sent. Try again.",
  number: "Type a number",
};
const plain = (value: number) => value.toLocaleString("en-US");

export function SetpointBase({
  value = 0,
  onSend,
  label = "Setpoint",
  unit = "",
  min = 0,
  max = 100,
  step = 1,
  format = plain,
  size = "medium",
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ask: asks,
  ready = () => true,
  onReview,
}: SetpointBaseProps & {
  /** Asked for before it can be sent. */
  ask?: (next: number, looks: Look) => ReactNode;
  /** All that is asked for is there. */
  ready?: (next: number) => boolean;
  /** Runs when someone starts to read it over, or goes back. */
  onReview?: () => void;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const [typed, setTyped] = useState("");
  const [reads, setReads] = useState(false);
  const [error, setError] = useState("");
  const [said, setSaid] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const send = useAsk();
  const write = (each: number) => `${format(each)}${unit && ` ${unit}`}`;
  const next = Number(typed.replace(",", "."));
  const change = typed.trim() !== "" && next !== value;

  function review(event: FormEvent) {
    event.preventDefault();
    if (reads) return go();
    if (!change) return;
    if (Number.isNaN(next)) return setError(say.number);
    if (next < min || next > max) return setError(`Between ${write(min)} and ${write(max)}`);
    setSaid("");
    setReads(true);
    onReview?.();
  }
  function back() {
    setReads(false);
    send.clear();
    onReview?.();
    requestAnimationFrame(() => field.current?.focus());
  }
  function go() {
    if (!ready(next)) return;
    void send.ask(
      () => onSend?.(next),
      () => {
        setReads(false);
        setTyped("");
        setSaid(`${say.sent}: ${label} ${write(next)}`);
      },
    );
  }
  return (
    <form
      noValidate
      onSubmit={review}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !reads || send.busy) return;
        event.preventDefault();
        back();
      }}
      {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      {reads ? (
        <div role="group" aria-label={`${say.review}: ${label}`}>
          <p className="font-medium">{label}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 text-lg tracking-[-0.02em] tabular-nums">
            <span className="text-(--btn-muted)">
              <span className="sr-only">From </span>
              {write(value)}
            </span>
            <ArrowRightIcon aria-hidden className="size-4 text-(--btn-muted) rtl:-scale-x-100" />
            <span className="font-medium">
              <span className="sr-only">to </span>
              {write(next)}
            </span>
            <span className={cn("ms-auto text-(--btn-muted)", fact, "text-[0.8125rem]")}>
              {next > value ? "+" : "−"}
              {write(Math.abs(Number((next - value).toPrecision(12))))}
            </span>
          </p>
          {asks?.(next, looks)}
          <p role="alert" className="text-[0.8125rem] text-(--btn-red) not-empty:mt-2">
            {send.failed ? say.failed : ""}
          </p>
          <div className="mt-3 flex gap-2">
            <Button {...looks} type="submit" size={size} busy={send.busy} disabled={!ready(next)} autoFocus={!asks}>
              {`${say.send} ${write(next)}`}
            </Button>
            <Button {...looks} size={size} variant="quiet" disabled={send.busy} onClick={back}>
              {say.back}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2">
          <Input
            {...looks}
            ref={field}
            label={label}
            size={size}
            inputMode="decimal"
            autoComplete="off"
            placeholder={format(value)}
            after={unit || undefined}
            disabled={disabled}
            value={typed}
            error={error || undefined}
            hint={`Now ${write(value)}. From ${format(min)} to ${format(max)}.`}
            onValueChange={(text) => {
              setTyped(text);
              setError("");
              setSaid("");
            }}
            onKeyDown={(event) => {
              const way = { ArrowUp: 1, ArrowDown: -1 }[event.key];
              if (!way) return;
              event.preventDefault();
              const from = typed.trim() === "" || Number.isNaN(next) ? value : next;
              setTyped(String(Number(Math.min(max, Math.max(min, from + way * step)).toPrecision(12))));
              setError("");
            }}
          />
          <Button
            {...looks}
            type="submit"
            size={size}
            variant="soft"
            disabled={disabled || !change}
            // In line with the field, under its label.
            className="mt-[calc(0.93em+0.5rem)] shrink-0"
          >
            {say.review}
          </Button>
        </div>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </form>
  );
}
