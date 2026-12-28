"use client";

import { useId, useRef, type MouseEvent, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import type { ButtonBaseProps, ButtonSize, ButtonVariant } from "./parts/button-props";
import { Note, Spinner, Stack, useFrame, useNote, useStill } from "./parts/button-parts";

export type { ButtonSize, ButtonVariant };

export type ButtonProps = ButtonBaseProps & {
  /** Shown before the text. Without any text it is a round button: give it an `aria-label`. */
  icon?: ReactNode;
  /** Shown after the text, such as an arrow. */
  iconEnd?: ReactNode;
  /** A few quiet letters at the end, such as a count or a shortcut. */
  detail?: ReactNode;
  /** For something that removes or stops. */
  danger?: boolean;
  /** Shows that it is working, at the same size. Give it text to say with what. */
  busy?: boolean | string;
  /** Makes it a link that looks like a button. */
  href?: string;
};

export function Button({
  variant = "solid",
  size = "medium",
  icon,
  iconEnd,
  detail,
  danger = false,
  busy = false,
  disabled = false,
  href,
  type = "button",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  children,
  onClick,
  ref,
  ...props
}: ButtonProps) {
  const element = useRef<HTMLElement>(null);
  const noteId = useId();
  const still = useStill(motion);
  const hasText = children !== undefined && children !== null && children !== false;
  const { group, frame } = useFrame({
    variant,
    size,
    danger,
    only: !hasText && detail === undefined,
    accent,
    theme,
    motion,
    corners,
    className,
    style,
  });
  const reason = typeof disabled === "string" ? disabled : undefined;
  const off = Boolean(disabled) || Boolean(group?.disabled);
  const note = useNote(Boolean(reason));
  const working = Boolean(busy);

  const inside = (
    <>
      {icon && <Stack at={working ? 1 : 0} still={still} items={[icon, <Spinner key="busy" />]} />}
      {hasText && (
        <Text busy={busy} spins={!icon} still={still}>
          {children}
        </Text>
      )}
      {/* Keeps the words apart when they are read out. */}
      {detail !== undefined && " "}
      {detail !== undefined && <span className="text-[0.92em] font-normal tabular-nums opacity-65">{detail}</span>}
      {iconEnd}
      {reason && (
        <Note id={noteId} of={element} showing={note.showing} onLost={note.hide} still={still}>
          {reason}
        </Note>
      )}
    </>
  );

  const shared = {
    ...props,
    ...frame,
    "aria-busy": working || undefined,
    "aria-describedby": reason ? noteId : props["aria-describedby"],
    onClick(event: MouseEvent<HTMLButtonElement>) {
      if (!off && !working) return onClick?.(event);
      // It can still be reached, so it can say why it is off.
      event.preventDefault();
      event.stopPropagation();
      if (reason) note.show();
    },
    ...(reason && note.watch),
  };
  const take = (made: HTMLElement | null) => {
    element.current = made;
    if (typeof ref === "function") return ref(made as HTMLButtonElement);
    if (ref) ref.current = made as HTMLButtonElement;
  };

  if (href !== undefined) {
    const stopped = off || working;
    return (
      <a
        {...(shared as object)}
        ref={take as Ref<HTMLAnchorElement>}
        href={stopped ? undefined : href}
        role={stopped ? "link" : undefined}
        aria-disabled={stopped || undefined}
        tabIndex={stopped ? 0 : props.tabIndex}
      >
        {inside}
      </a>
    );
  }
  return (
    <button
      {...shared}
      ref={take}
      type={type}
      disabled={off && !reason}
      aria-disabled={Boolean(reason) || working || undefined}
    >
      {inside}
    </button>
  );
}

/** What it says. While it works, that gives way to a spinner or to other words, and keeps its room. */
function Text({
  busy,
  spins,
  still,
  children,
}: {
  busy: boolean | string;
  spins: boolean;
  still: boolean;
  children: ReactNode;
}) {
  const other =
    typeof busy === "string" ? (
      <span className={cn(spins && "animate-pulse")}>{busy}</span>
    ) : (
      <>
        <Spinner />
        {/* The words are out of sight now, and the button still needs its name. */}
        {busy && <span className="sr-only">{children}</span>}
      </>
    );
  // With an icon, that is what spins, and the words stay.
  const gives = Boolean(busy) && (spins || busy !== true);
  return <Stack at={gives ? 1 : 0} still={still} items={spins || busy !== true ? [children, other] : [children]} />;
}
