"use client";

import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Badge } from "./badge";
import { Button } from "./button";
import type { ButtonSize } from "./parts/button-props";
import { NoticeBase, type Notice, type NoticeBaseProps } from "./parts/notice-base";
import { BellIcon } from "./parts/signs";
import { Popover } from "./popover";

export type { Notice };
export type NotificationCenterProps = NoticeBaseProps;

export function NotificationCenter(props: NotificationCenterProps) {
  return <NoticeBase {...props} />;
}

export type NotificationBellProps = Omit<ComponentProps<"button">, "children"> &
  Look & {
    /** What opens under it, such as a Notification Center. Without it, it is only a button. */
    children?: ReactNode;
    /** How many are new. At 0 the number goes away. */
    count?: number;
    /** The most it counts to. Above that it says 99+. */
    max?: number;
    /** What the button is called, for screen readers. */
    label?: string;
    /** The word after the number, for screen readers. */
    unreadLabel?: string;
    /** How large it is. */
    size?: ButtonSize;
    /** How much it stands out. */
    variant?: "soft" | "outline" | "quiet";
    /** Which edge of the button the panel lines up with. */
    align?: "start" | "center" | "end";
    /** Whether it is open, when you keep it yourself. */
    open?: boolean;
    /** Runs when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
  };

/** A bell with how many are new. The number rolls when it changes, and the bell itself stays still. */
export function NotificationBell({
  children,
  count = 0,
  max = 99,
  label = "Notifications",
  unreadLabel = "unread",
  size = "medium",
  variant = "quiet",
  align = "end",
  open,
  onOpenChange,
  accent,
  theme,
  motion,
  corners,
  ...props
}: NotificationBellProps) {
  const looks = { accent, theme, motion, corners };
  const said = count > 0 ? `${count > max ? `${max}+` : count} ${unreadLabel}` : "";
  const button = (
    <Button
      {...props}
      {...looks}
      size={size}
      variant={variant}
      icon={<BellIcon />}
      aria-label={said ? `${label}, ${said}` : label}
    />
  );
  return (
    <>
      <Badge
        {...looks}
        aria-hidden
        count={count}
        max={max}
        on={
          children ? (
            <Popover
              {...looks}
              label={label}
              align={align}
              open={open}
              onOpenChange={onOpenChange}
              content={children}
              className="w-96 max-w-[calc(100vw-1rem)] overflow-clip p-0 [&>*]:border-0"
            >
              {button}
            </Popover>
          ) : (
            button
          )
        }
      />
      <span data-kazi="" role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
