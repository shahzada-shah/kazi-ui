"use client";

import { useLayoutEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { sizes, useStill } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { dress } from "./dress";

/** What a field that is not one box takes. */
export type FramedProps = Look & {
  /** What goes in it. */
  label?: string;
  /** A line under it that helps. */
  hint?: ReactNode;
  /** What is wrong with it. It takes the place of the hint, and is read out. */
  error?: ReactNode;
  /** How large it is. */
  size?: ButtonSize;
  /** Dims it and takes no input. */
  disabled?: boolean;
  /** Your own classes. They win over the built-in ones. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: CSSProperties;
};

export const noteId = (id: string, { hint, error }: Pick<FramedProps, "hint" | "error">) =>
  hint || error ? `${id}-note` : undefined;

/** A label above, and a hint or an error under a field of any shape. A `group` has more than one thing in it. */
export function Framed({
  id,
  group = false,
  beside,
  given: { label, hint, error, size = "medium", disabled, accent, theme, motion, corners, className, style },
  children,
  ...props
}: Omit<ComponentProps<"div">, "id"> & {
  id: string;
  group?: boolean;
  /** Stands across from the label. */ beside?: ReactNode;
  given: FramedProps;
}) {
  const still = useStill(motion);
  const box = useRef<HTMLDivElement>(null);
  const wrong = Boolean(error);
  const before = useRef(wrong);
  useLayoutEffect(() => {
    if (wrong && !before.current && !still)
      box.current?.animate(
        [0, -5, 4, -2, 1, 0].map((x) => ({ translate: `${x}px` })),
        { duration: 340, easing: "ease-out" },
      );
    before.current = wrong;
  }, [wrong, still]);
  const Name = group ? "p" : "label";
  const name = label && (
    <Name
      id={`${id}-name`}
      {...(!group && { htmlFor: id })}
      className={cn("block w-fit text-[0.93em] leading-none font-medium tracking-[-0.005em]", !beside && "mb-2")}
    >
      {label}
    </Name>
  );
  return (
    <div
      {...props}
      {...(group && {
        role: props.role ?? "group",
        "aria-labelledby": label ? `${id}-name` : undefined,
        "aria-describedby": noteId(id, { hint, error }),
      })}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start",
        sizes[size],
        disabled && "opacity-50",
      )}
    >
      {beside ? (
        <div className="mb-2 flex min-w-0 items-baseline gap-2">
          {name}
          {beside}
        </div>
      ) : (
        name
      )}
      <div ref={box}>{children}</div>
      <p
        id={`${id}-note`}
        aria-live="polite"
        className={cn(
          "text-[0.8125rem] leading-snug text-pretty",
          Boolean(error || hint) && "pt-1.5",
          error ? "text-(--btn-red)" : "text-(--btn-muted)",
        )}
      >
        {error || hint}
      </p>
    </div>
  );
}
