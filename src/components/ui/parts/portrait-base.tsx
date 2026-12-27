"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { Button } from "../button";
import type { ButtonSize } from "./button-props";
import { accepts, fileSize } from "./file-size";
import { TrashIcon, UploadIcon } from "./signs";
import { dress } from "./dress";

export type PortraitBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** Whose picture it is. Without one, the initials show. */
    name?: string;
    /** The picture there is now. */
    src?: string;
    /** Called with a new picture, or with nothing once it was removed. With a promise it waits, and says so when that fails. */
    onValueChange?: (file: File | null) => void | Promise<unknown>;
    /** What it is called. */
    label?: string;
    /** A line of help. Left out, it says how large a file can be. */
    hint?: ReactNode;
    /** What is wrong, in place of the hint. */
    error?: ReactNode;
    /** The kinds of files it takes. */
    accept?: string;
    /** How large a file can be, in bytes. */
    maxBytes?: number;
    /** How large it is. */
    size?: ButtonSize;
    /** Dims it and takes no input. */
    disabled?: boolean;
    /** The words on it. */
    labels?: Partial<typeof words>;
  };

const words = {
  upload: "Upload",
  replace: "Replace",
  remove: "Remove",
  saved: "Saved",
  removed: "Removed",
  busy: "Saving",
  failed: "That did not work. Try again.",
  wrongKind: "That is not a picture.",
  tooLarge: (most: string) => `That is too large. It can be up to ${most}.`,
};
const wide = { small: 48, medium: 64, large: 88 };

/** A picture of someone, with ways to change it. */
export function PortraitBase({
  name = "",
  src,
  onValueChange,
  label = "Picture",
  hint,
  error,
  accept = "image/*",
  maxBytes = 5_000_000,
  size = "medium",
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  before,
  instead,
  over = false,
  box,
  ...props
}: PortraitBaseProps & {
  /** Has the file first. It calls `take` when it is done with it. */
  before?: (file: File, take: (file: File) => void) => void;
  /** Takes the place of everything. */
  instead?: ReactNode;
  /** Whether a file is held over it. */
  over?: boolean;
  /** What else goes on the outer element. It hears of a file through `take`. */
  box?: (take: (file: File) => void) => ComponentProps<"div">;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const say = { ...words, ...labels };
  const input = useRef<HTMLInputElement>(null);
  const [fresh, setFresh] = useState<{ url: string } | "none" | null>(null);
  const [state, setState] = useState<{ kind: "busy" | "fine" | "wrong"; text: string } | null>(null);
  const url = fresh && fresh !== "none" ? fresh.url : undefined;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  const shown = fresh === "none" ? undefined : (url ?? src);

  const tell = async (file: File | null, back: typeof fresh) => {
    const answer = onValueChange?.(file);
    const done = file ? say.saved : say.removed;
    if (!(answer instanceof Promise)) return setState({ kind: "fine", text: done });
    setState({ kind: "busy", text: say.busy });
    try {
      await answer;
      setState({ kind: "fine", text: done });
    } catch {
      setFresh(back);
      setState({ kind: "wrong", text: say.failed });
    }
  };
  const keep = (file: File) => {
    setFresh({ url: URL.createObjectURL(file) });
    void tell(file, null);
  };
  const take = (file: File) => {
    if (!accepts(file, accept)) return setState({ kind: "wrong", text: say.wrongKind });
    if (file.size > maxBytes) return setState({ kind: "wrong", text: say.tooLarge(fileSize(maxBytes)) });
    if (before) before(file, keep);
    else keep(file);
  };
  const busy = state?.kind === "busy";
  const wrong = error ?? (state?.kind === "wrong" ? state.text : undefined);
  const extra = box?.(take);
  return (
    <div
      role="group"
      aria-labelledby={`${id}-name`}
      {...extra}
      {...props}
      {...dress({ ...looks, className, style }, "w-full min-w-0 text-start text-sm", disabled && "opacity-50")}
    >
      {instead ?? (
        <div className="flex items-center gap-4">
          <span className="relative flex">
            <Avatar
              {...looks}
              name={name || label}
              src={shown}
              size={wide[size]}
              className={cn(busy && "opacity-50")}
            />
            {over && (
              <span
                aria-hidden
                className="absolute -inset-1 rounded-(--btn-corner) border border-dashed border-(--btn-tone)"
              />
            )}
          </span>
          <div className="grid min-w-0 gap-2">
            <p id={`${id}-name`} className="text-[0.93em] leading-none font-medium">
              {label}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                {...looks}
                size="small"
                variant="soft"
                icon={<UploadIcon />}
                busy={busy}
                disabled={disabled}
                aria-describedby={`${id}-note`}
                onClick={() => input.current?.click()}
              >
                {shown ? say.replace : say.upload}
              </Button>
              {shown && (
                <Button
                  {...looks}
                  size="small"
                  variant="quiet"
                  icon={<TrashIcon />}
                  disabled={disabled || busy}
                  onClick={() => {
                    const was = fresh;
                    setFresh("none");
                    void tell(null, was);
                  }}
                >
                  {say.remove}
                </Button>
              )}
            </div>
            <p
              id={`${id}-note`}
              role="status"
              className={cn("text-[0.8125rem] leading-snug", wrong ? "text-(--btn-red)" : "text-(--btn-muted)")}
            >
              {wrong ?? state?.text ?? hint ?? `A picture, up to ${fileSize(maxBytes)}`}
            </p>
          </div>
        </div>
      )}
      {/* The button is what people press, and this only opens the files. */}
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        aria-label={label}
        disabled={disabled}
        onChange={(event) => {
          const [file] = event.target.files ?? [];
          event.target.value = "";
          if (file) take(file);
        }}
      />
    </div>
  );
}
