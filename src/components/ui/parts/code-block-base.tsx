"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { lineInside } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { CopyButton } from "./copy-button";
import { dress, panel } from "./dress";

export type CodeBlockBaseProps = Omit<ComponentProps<"figure">, "children"> &
  Look & {
    /** The code, as it is. */
    code?: string;
    /** The name of the file, over it. */
    file?: ReactNode;
    /** What kind of code it is, such as `TypeScript`. */
    language?: string;
    /** Leaves out the button that copies it. */
    hideCopy?: boolean;
    /** How large it is. */
    size?: ButtonSize;
    /** The most it is high, such as `20rem`. It scrolls after that. */
    maxHeight?: string;
  };

const sizes = {
  small: "text-[0.75rem] leading-5",
  medium: "text-[0.8125rem] leading-[1.375rem]",
  large: "text-sm leading-6",
};

export function CodeBlockBase({
  code = "",
  file,
  language,
  hideCopy = false,
  size = "medium",
  maxHeight,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  children,
  ...props
}: CodeBlockBaseProps & {
  /** The code in lines of its own, in place of the plain one. */
  children?: ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const copy = !hideCopy && <CopyButton {...looks} size="small" variant="quiet" value={code} label="Copy the code" />;
  const head = file || language;
  return (
    <figure
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "relative m-0 flex w-full min-w-0 flex-col overflow-clip text-start [--fill:var(--btn-well)]",
      )}
    >
      {head && (
        <figcaption className="flex min-h-10 items-center gap-3 border-b border-(--btn-line) ps-4 pe-1.5 text-[0.8125rem]">
          <span className="min-w-0 flex-1 truncate font-mono text-[0.75rem]">{file ?? language}</span>
          {file && language && <span className="text-(--btn-muted)">{language}</span>}
          {copy}
        </figcaption>
      )}
      <pre
        tabIndex={0}
        aria-label={typeof file === "string" ? file : (language ?? "Code")}
        className={cn(
          "m-0 min-h-0 overflow-auto overscroll-x-contain py-3.5 font-mono tracking-normal [contain:inline-size] [scrollbar-width:thin] [tab-size:2]",
          !head && copy && "pe-12",
          sizes[size],
          lineInside,
        )}
        style={{ maxHeight }}
      >
        <code className="block w-fit min-w-full font-[inherit]">
          {children ?? <span className="block px-4 whitespace-pre">{code}</span>}
        </code>
      </pre>
      {!head && copy && <span className="absolute end-1.5 top-1.5">{copy}</span>}
    </figure>
  );
}
