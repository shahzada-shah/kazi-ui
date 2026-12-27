"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Timestamp } from "../timestamp";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";
import { LaptopIcon, MonitorIcon, PhoneDeviceIcon, TabletIcon } from "./signs";

export type SignedInDevice = {
  id: string;
  /** What it is, such as `MacBook Air`. */
  device: string;
  kind?: "phone" | "tablet" | "laptop" | "desktop";
  /** The browser and the system, such as `Safari on macOS`. */
  browser?: string;
  /** Where it was used last. */
  location?: string;
  /** When it was used last: a date, a text or milliseconds. */
  lastActive?: Date | string | number;
  /** The one people are looking at this with. It cannot be signed out here. */
  current?: boolean;
};

export type DevicesBaseProps<Device extends SignedInDevice = SignedInDevice> = Omit<
  ComponentProps<"section">,
  "children" | "title"
> &
  Look & {
    /** Where someone is signed in. */
    sessions?: readonly Device[];
    /** Runs when someone signs a device out. With a promise it waits, and says so when that fails. */
    onRevoke?: (id: string) => void | Promise<unknown>;
    title?: ReactNode;
    description?: ReactNode;
    /** Asks once more before it signs a device out. */
    confirm?: boolean;
    /** A panel with a line around it, or only the rows. */
    variant?: "card" | "plain";
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  current: "This device",
  revoke: "Sign out",
  question: (device: string) => `Sign out ${device}?`,
  detail: "Someone has to sign in again to use it there.",
  gone: (device: string) => `${device} is signed out`,
  empty: "Nobody is signed in",
};
const signs = { phone: PhoneDeviceIcon, tablet: TabletIcon, laptop: LaptopIcon, desktop: MonitorIcon };

export function DevicesBase<Device extends SignedInDevice>({
  sessions = [],
  onRevoke,
  title = "Where you are signed in",
  description,
  confirm = true,
  variant = "card",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  note,
  under,
  ...props
}: DevicesBaseProps<Device> & {
  /** Stands at the end of the head. */
  head?: ReactNode;
  /** Stands under a device. */
  note?: (device: Device) => ReactNode;
  under?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);
  // The current one is always first, so people find it.
  const ordered = [...sessions].sort((a, b) => Number(b.current ?? false) - Number(a.current ?? false));
  const revoke = async ({ id, device }: Device) => {
    await onRevoke?.(id);
    setSaid(say.gone(device));
    list.current?.focus();
  };
  return (
    <section
      aria-label={typeof title === "string" ? title : "Sessions"}
      {...props}
      {...dress(
        { ...looks, className, style },
        variant === "card" && cn(panel, "p-5"),
        "grid w-full min-w-0 gap-4 text-start",
      )}
    >
      {(title || head) && (
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>
            {description && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{description}</p>}
          </div>
          {head}
        </header>
      )}
      {ordered.length === 0 && <p className="py-4 text-center text-sm text-(--btn-muted)">{say.empty}</p>}
      <ul ref={list} tabIndex={-1} className="m-0 grid list-none p-0 outline-none">
        {ordered.map((session) => {
          const { id, device, kind = "laptop", browser, location, lastActive, current } = session;
          const Sign = signs[kind];
          const button = (
            <Button
              {...looks}
              size="small"
              variant="soft"
              aria-label={`${say.revoke} ${device}`}
              onClick={confirm ? undefined : () => void revoke(session)}
            >
              {say.revoke}
            </Button>
          );
          return (
            <li key={id} className="grid gap-3 border-t border-(--btn-line) py-3.5 first:border-0 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-[min(0.625rem,var(--btn-corner))] bg-(--btn-soft) text-(--btn-muted)"
                >
                  <Sign size="1.125rem" />
                </span>
                <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                    {device}
                    {current && (
                      <span className="rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-on-soft) px-1.5 py-0.5 text-[0.75rem] font-normal">
                        {say.current}
                      </span>
                    )}
                  </span>
                  <span className="text-[0.8125rem] text-(--btn-muted)">
                    {[browser, location].filter(Boolean).join(" · ")}
                  </span>
                  {lastActive !== undefined && !current && (
                    <span className={cn("text-(--btn-muted)", fact)}>
                      <Timestamp {...looks} value={lastActive} className="text-[1em]" />
                    </span>
                  )}
                </div>
                {!current &&
                  onRevoke &&
                  (confirm ? (
                    <ConfirmPopover
                      {...looks}
                      align="end"
                      title={say.question(device)}
                      description={say.detail}
                      confirmLabel={say.revoke}
                      onConfirm={() => revoke(session)}
                    >
                      {button}
                    </ConfirmPopover>
                  ) : (
                    button
                  ))}
              </div>
              {note?.(session)}
            </li>
          );
        })}
      </ul>
      {under}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
