"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { edged, lineInside } from "./button-parts";
import { fieldButton } from "./field-parts";
import { Framed, noteId, type FramedProps } from "./framed";
import { heldKeys, onMac, readKeys, sayKeys, showKeys } from "./shortcuts";
import { CloseIcon, UndoIcon } from "./signs";
import { Keys } from "./tooltip-parts";

export type ShortcutBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  FramedProps & {
    /** The keys, such as `Meta+Shift+K`, when you keep them yourself. */
    value?: string | null;
    /** The keys at the start. A small button brings them back. */
    defaultValue?: string | null;
    /** Called with the new keys, or with nothing when they were taken away. */
    onValueChange?: (value: string | null) => void;
    /** Also takes a key on its own, without Command, Control or Option. */
    allowPlain?: boolean;
    /** What it says while nothing is set. */
    placeholder?: string;
    /** What it says while it waits for keys. */
    recordingLabel?: string;
    /** The name of the value in a form. */
    name?: string;
    /** What the small buttons are called, for screen readers. */
    labels?: { clear?: string; reset?: string };
  };

/** Waits for keys. Escape goes back, Backspace takes the keys away, and Tab leaves as it always does. */
export function ShortcutBase({
  value,
  defaultValue = null,
  onValueChange,
  allowPlain = false,
  placeholder = "Press to set",
  recordingLabel = "Press the keys",
  name,
  labels,
  label = "Shortcut",
  hint,
  error,
  size,
  disabled,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  steps = 1,
  wait = 1200,
  warn,
  ...props
}: ShortcutBaseProps & {
  /** How many presses one shortcut can have. */
  steps?: number;
  /** How long it waits for the next one, in milliseconds. */
  wait?: number;
  /** Something to know about these keys. */
  warn?: (keys: string) => ReactNode;
}) {
  const own = useId();
  const field = id ?? own;
  const mac = useSyncExternalStore(...onMac);
  const [keys, setKeys] = useKept<string | null>(value, defaultValue, onValueChange);
  const [taken, setTaken] = useState<string[] | null>(null);
  const [held, setHeld] = useState("");
  const [plain, setPlain] = useState(false);
  const [said, setSaid] = useState("");
  const next = useRef<ReturnType<typeof setTimeout>>(undefined);
  const caught = useRef(false);
  useEffect(() => () => clearTimeout(next.current), []);

  const stop = () => {
    clearTimeout(next.current);
    setTaken(null);
    setHeld("");
    setPlain(false);
  };
  const finish = (all: string[]) => {
    stop();
    const now = all.join(" ");
    setKeys(now);
    setSaid(`${all.map((each) => sayKeys(each, mac)).join(", then ")}`);
  };
  const clear = () => {
    stop();
    setKeys(null);
    setSaid("No keys");
  };
  function press(event: KeyboardEvent<HTMLButtonElement>) {
    if (!taken) return;
    if (event.key === "Tab" && !heldKeys(event).filter((key) => key !== "Shift").length) return;
    event.preventDefault();
    event.stopPropagation();
    caught.current = true;
    if (event.repeat) return;
    const bare = heldKeys(event).length === 0;
    if (bare && event.key === "Escape") return stop();
    if (bare && event.key === "Backspace") return clear();
    if (bare && event.key === "Enter" && taken.length) return finish(taken);
    const now = readKeys(event);
    if (!now) return setHeld(heldKeys(event).join("+"));
    // One letter on its own would get in the way of typing.
    if (!allowPlain && !taken.length && !/^F\d+$/.test(event.key) && !/Meta|Ctrl|Alt/.test(now)) return setPlain(true);
    const all = [...taken, now];
    setPlain(false);
    setHeld("");
    if (all.length >= steps) return finish(all);
    setTaken(all);
    clearTimeout(next.current);
    next.current = setTimeout(() => finish(all), wait);
  }

  const shown = taken ? [...taken, ...(held ? [held] : [])] : (keys?.split(" ").filter(Boolean) ?? []);
  const note = keys && !taken ? warn?.(keys) : undefined;
  const help = taken && plain ? "Add Command, Control or Option to it." : hint;
  return (
    <Framed
      {...props}
      id={field}
      given={{ label, hint: note ?? help, error, size, disabled, accent, theme, motion, corners, className, style }}
    >
      <div
        className={cn(
          "flex h-(--btn) items-center gap-2 rounded-[min(0.6875rem,var(--btn-corner))] pe-3",
          edged,
          "[--fill:var(--btn-well)]",
          taken && "[--btn-edge:linear-gradient(var(--btn-tone),var(--btn-tone))]",
        )}
      >
        <button
          type="button"
          id={field}
          disabled={disabled}
          aria-labelledby={`${field}-name ${field}-keys`}
          aria-describedby={noteId(field, { hint: note ?? help, error })}
          onClick={() => {
            if (caught.current) return void (caught.current = false);
            setTaken([]);
            setSaid(recordingLabel);
          }}
          onKeyDown={press}
          onKeyUp={(event) => {
            if (taken) setHeld(heldKeys(event).join("+"));
            // The key that was caught does not press the button as it comes up.
            if (caught.current) event.preventDefault();
            caught.current = false;
          }}
          onBlur={stop}
          className={cn(
            "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[inherit] ps-3 text-start disabled:cursor-default",
            lineInside,
          )}
        >
          <span id={`${field}-keys`} className="flex min-w-0 items-center gap-2">
            {shown.length ? (
              shown.map((each, index) => (
                <span key={index} className="flex items-center gap-2">
                  {index > 0 && <span className="text-[0.8125rem] text-(--btn-muted)">then</span>}
                  <span className="sr-only">{sayKeys(each, mac)}</span>
                  <span aria-hidden className="flex">
                    <Keys keys={showKeys(each, mac)} />
                  </span>
                </span>
              ))
            ) : (
              <span className="truncate text-(--btn-muted)">{taken ? recordingLabel : placeholder}</span>
            )}
          </span>
        </button>
        {!disabled && !taken && defaultValue && keys !== defaultValue && (
          <button
            type="button"
            aria-label={labels?.reset ?? "Back to how it was"}
            onClick={() => {
              setKeys(defaultValue);
              setSaid(
                defaultValue
                  .split(" ")
                  .map((each) => sayKeys(each, mac))
                  .join(", then "),
              );
            }}
            className={fieldButton}
          >
            <UndoIcon size={14} />
          </button>
        )}
        {!disabled && !taken && keys && (
          <button
            type="button"
            aria-label={labels?.clear ?? "Take the keys away"}
            onClick={clear}
            className={fieldButton}
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
      {name && <input type="hidden" name={name} value={keys ?? ""} />}
      <span role="status" className="sr-only">
        {said}
      </span>
    </Framed>
  );
}
