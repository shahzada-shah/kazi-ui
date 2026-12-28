"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Avatar, type AvatarStatus } from "../avatar";
import { line, useStill } from "./button-parts";
import { dress } from "./dress";
import type { MenuItem } from "./menu-parts";
import { popupRow, popupShape, usePopup } from "./popup";
import { ChevronsUpDownIcon, LogOutIcon } from "./signs";
import { Keys } from "./tooltip-parts";

export type AccountMenuGroup = { /** What the rows have in common. */ label?: string; items: readonly MenuItem[] };
export type AccountBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** Who is signed in. */
    name?: string;
    /** A quieter line under the name, such as an address or a role. */
    detail?: ReactNode;
    /** The address of their picture. Without one it shows their letters. */
    picture?: string;
    /** Whether they are there, as a dot on the picture and in words. */
    status?: AvatarStatus;
    /** What the dot means, in your own words. */
    statusLabel?: string;
    /** The rows, or groups of them with a line between. */
    items?: readonly (MenuItem | AccountMenuGroup)[];
    /** Something of your own over the last row, such as a Theme Switch. */
    children?: ReactNode;
    /** Adds a row at the end that signs out, and runs when it is pressed. */
    onSignOut?: () => void;
    /** What that row says. */
    signOutLabel?: string;
    /** The picture alone, or with the name beside it, for the foot of a Sidebar. */
    variant?: "picture" | "row";
    /** How large the picture on the button is, in pixels. */
    size?: number;
    /** What the button is called, for screen readers. The name follows it. */
    label?: string;
    /** The edge the panel lines up with. */
    align?: "start" | "end";
  };

const NONE: readonly (MenuItem | AccountMenuGroup)[] = [];
const words: Record<AvatarStatus, string> = { online: "Online", away: "Away", busy: "Busy", offline: "Offline" };

export function AccountBase({
  name = "",
  detail,
  picture,
  status,
  statusLabel = status && words[status],
  items = NONE,
  children,
  onSignOut,
  signOutLabel = "Sign out",
  variant = "picture",
  size = 32,
  label = "Account",
  align = variant === "row" ? "start" : "end",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  under,
  more,
  ...props
}: AccountBaseProps & {
  /** Stands under the name. */
  under?: (close: () => void) => ReactNode;
  /** Stands after the rows. */
  more?: (close: () => void) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const still = useStill(motion);
  useFadeAway(float, open);
  usePopup(anchor, float, { open, onClose: () => setOpen(false), align, gap: 6 });
  useEffect(() => {
    if (open) float.current?.focus({ preventScroll: true });
  }, [open]);
  const close = () => {
    setOpen(false);
    document.getElementById(`${id}-open`)?.focus({ preventScroll: true });
  };
  // Rows that stand alone are one group, up to the next group that was given.
  const groups: { label?: string; items: MenuItem[]; loose?: boolean }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if ("items" in item) groups.push({ label: item.label, items: [...item.items] });
    else if (last?.loose) last.items.push(item);
    else groups.push({ items: [item], loose: true });
  }
  const row = (item: MenuItem, key: string) => {
    const shared = {
      "data-item": item.disabled ? undefined : key,
      className: cn(
        popupRow,
        "cursor-pointer",
        item.danger && "text-(--btn-red)",
        item.disabled && "cursor-default opacity-50 hover:bg-transparent",
      ),
    };
    const inside = (
      <>
        {item.icon && (
          <span aria-hidden className={cn("flex", !item.danger && "text-(--btn-muted)")}>
            {item.icon}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        {item.keys && (
          <span aria-hidden className="ps-4 text-(--btn-muted)">
            <Keys keys={item.keys} />
          </span>
        )}
      </>
    );
    return item.href && !item.disabled ? (
      <a
        {...shared}
        href={item.href}
        onClick={() => {
          item.onSelect?.();
          setOpen(false);
        }}
      >
        {inside}
      </a>
    ) : (
      <button
        {...shared}
        type="button"
        disabled={item.disabled}
        onClick={() => {
          close();
          item.onSelect?.();
        }}
      >
        {inside}
      </button>
    );
  };
  const who = (
    <span className="min-w-0 flex-1">
      <span className="block truncate font-medium tracking-[-0.005em]">{name}</span>
      {detail && <span className="block truncate text-[0.8125rem] leading-snug text-(--btn-muted)">{detail}</span>}
    </span>
  );
  const part = "border-t border-(--btn-line) p-1";
  return (
    <div
      {...props}
      ref={anchor}
      {...dress(
        { ...looks, className, style },
        "min-w-0 text-start text-sm",
        variant === "row" ? "w-full max-w-72" : "inline-flex",
      )}
    >
      <button
        id={`${id}-open`}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={[label, name].filter(Boolean).join(": ")}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" || open) return;
          event.preventDefault();
          setOpen(true);
        }}
        className={cn(
          "cursor-pointer",
          variant === "row"
            ? "flex min-h-12 w-full items-center gap-2.5 rounded-[min(0.6875rem,var(--btn-corner))] p-1.5 text-start transition-colors duration-150 hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft)"
            : "flex rounded-full transition-opacity duration-150 hover:opacity-85",
          line,
        )}
      >
        <Avatar {...looks} aria-hidden name={name} src={picture} status={status} size={size} className="shrink-0" />
        {variant === "row" && (
          <>
            {who}
            <ChevronsUpDownIcon className="size-4 shrink-0 text-(--btn-muted)" />
          </>
        )}
      </button>
      {open && (
        <div
          ref={float}
          id={id}
          popover="manual"
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          {...dress(looks, popupShape(still), "w-64 max-w-[calc(100vw-1rem)] text-sm")}
          onKeyDown={(event) => {
            const target = event.target as HTMLElement;
            // What is put in has keys of its own.
            if (
              !event.defaultPrevented &&
              /^(ArrowUp|ArrowDown|Home|End)$/.test(event.key) &&
              (target === event.currentTarget || target.closest("[data-item]"))
            )
              rove(event);
          }}
        >
          <div className="flex items-center gap-3 px-3.5 py-3">
            <Avatar {...looks} aria-hidden name={name} src={picture} status={status} size={36} className="shrink-0" />
            {who}
            {status && !under && <span className="shrink-0 text-[0.8125rem] text-(--btn-muted)">{statusLabel}</span>}
          </div>
          {under && <div className="border-t border-(--btn-line)">{under(close)}</div>}
          {groups.map((group, index) => (
            <div key={index} role={group.label ? "group" : undefined} aria-label={group.label} className={part}>
              {group.label && (
                <p aria-hidden className="px-2.5 pt-1.5 pb-1 text-[0.75rem] text-(--btn-muted)">
                  {group.label}
                </p>
              )}
              {group.items.map((item, at) => (
                <div key={at}>{row(item, `${index}-${at}`)}</div>
              ))}
            </div>
          ))}
          {more && <div className={part}>{more(close)}</div>}
          {children && (
            <div className="flex min-h-11 items-center justify-between gap-3 border-t border-(--btn-line) px-3.5 py-2">
              {children}
            </div>
          )}
          {onSignOut && (
            <div className={part}>{row({ label: signOutLabel, icon: <LogOutIcon />, onSelect: onSignOut }, "out")}</div>
          )}
        </div>
      )}
    </div>
  );
}
