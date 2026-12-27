"use client";

import { useId, useRef, useState, type ComponentProps } from "react";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import { fact } from "./parts/button-parts";
import { Field, fieldButton, join } from "./parts/field-parts";
import type { FieldBaseProps } from "./parts/field-props";
import { fileSize } from "./parts/file-size";
import { CloseIcon, UploadIcon } from "./parts/signs";

export type FileInputProps = Omit<ComponentProps<"input">, "size" | "type" | "value" | "defaultValue" | "multiple"> &
  Omit<FieldBaseProps, "labelAt" | "count" | "onValueChange"> & {
    /** Runs with the file someone picks, or null when they take it away. */
    onValueChange?: (file: File | null) => void;
    /** What the field says before there is a file. */
    placeholder?: string;
    /** What the cross is called, for screen readers. */
    clearLabel?: string;
  };

export function FileInput({
  label,
  hint,
  error,
  variant,
  size,
  errorMotion,
  onValueChange,
  placeholder = "Choose a file",
  clearLabel = "Take the file away",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  disabled,
  onChange,
  ref,
  ...props
}: FileInputProps) {
  const own = useId();
  const name = id ?? own;
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  useFormReset(input, () => setFile(null));
  return (
    <Field
      id={name}
      text=""
      off={disabled}
      given={{ label, hint, error, variant, size, errorMotion, accent, theme, motion, corners, className, style }}
    >
      <span aria-hidden className="flex text-(--btn-muted)">
        <UploadIcon size="1.15em" />
      </span>
      <span className={cn("min-w-0 flex-1 truncate", !file && "text-(--btn-muted)")}>
        {file ? file.name : placeholder}
      </span>
      {file && <span className={cn("shrink-0 text-(--btn-muted)", fact)}>{fileSize(file.size)}</span>}
      {/* The real input lies over all of it, so a press and a file dropped on it both count. */}
      <input
        {...props}
        ref={join(input, ref)}
        id={name}
        type="file"
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={
          [props["aria-describedby"], (error || hint) && `${name}-note`].filter(Boolean).join(" ") || undefined
        }
        onChange={(event) => {
          onChange?.(event);
          const next = event.target.files?.[0] ?? null;
          setFile(next);
          onValueChange?.(next);
        }}
        className="absolute inset-0 size-full cursor-pointer appearance-none text-[0] opacity-0 file:cursor-pointer"
      />
      {file && !disabled && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            if (input.current) input.current.value = "";
            setFile(null);
            onValueChange?.(null);
            input.current?.focus();
          }}
          className={cn(fieldButton, "z-1")}
        >
          <CloseIcon size={14} />
        </button>
      )}
    </Field>
  );
}
