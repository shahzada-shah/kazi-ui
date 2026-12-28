"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { Button, type ButtonProps } from "../button";
import { Sayings, Stack, useStill } from "./button-parts";
import { dress } from "./dress";
import { MenuRow, useMenuKeys } from "./menu-parts";
import { popupShape, usePopup } from "./popup";
import { CheckIcon, LinkIcon, MessageIcon, ShareIcon } from "./signs";

export type ShareChoice = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Makes it a link, such as one that writes a mail. */
  href?: string;
  onSelect?: () => void;
};
export type ShareBaseProps = Omit<ButtonProps, "href" | "title" | "children" | "icon" | "iconEnd" | "detail"> & {
  /** The address that is shared. Left out, it is the one of this page. */
  url?: string;
  /** What it is called. A mail gets it as its subject. */
  title?: string;
  /** What the button says. An empty text leaves only the sign. */
  label?: string;
  /** More ways, after the link and the mail. */
  choices?: readonly ShareChoice[];
  /** Leaves out the mail. */
  hideMail?: boolean;
  /** Runs with the way someone took: `copy`, `mail`, or the id of yours. */
  onShare?: (id: string) => void;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  copy: "Copy link",
  mail: "Send by mail",
  copied: "Link copied",
  failed: "The link could not be copied",
};
const NONE: readonly ShareChoice[] = [];

export type ShareParts = {
  /** Runs before the choices open. It says yes when it took the press. */
  onOpen?: (what: { url: string; title?: string }) => boolean;
  /** Shows on the button for a moment that the link was copied. */
  confirms?: boolean;
};

export function ShareBase({
  url,
  title,
  label = "Share",
  choices = NONE,
  hideMail = false,
  onShare,
  labels,
  parts,
  variant = "outline",
  onClick,
  ...props
}: ShareBaseProps & { parts?: ShareParts }) {
  const say = { ...words, ...labels };
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState<"" | "copied" | "failed">("");
  const still = useStill(motion);
  const keys = useMenuKeys();
  useFadeAway(panel, open);
  usePopup(anchor, panel, { open, onClose: () => setOpen(false), align: "start", gap: 4 });
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("[data-item]")?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 2000);
    return () => clearTimeout(timer);
  }, [said]);
  const address = () => url ?? location.href;
  const close = () => {
    setOpen(false);
    document.getElementById(`${id}-by`)?.querySelector("button")?.focus({ preventScroll: true });
  };
  const take = (choice: ShareChoice) => {
    close();
    choice.onSelect?.();
    onShare?.(choice.id);
  };
  async function copy() {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(address());
    } catch {
      next = "failed";
    }
    setSaid(next);
  }
  const mail = () => {
    location.href = `mailto:?subject=${encodeURIComponent(title ?? "")}&body=${encodeURIComponent(address())}`;
  };
  const rows: readonly ShareChoice[] = [
    { id: "copy", label: say.copy, icon: <LinkIcon />, onSelect: () => void copy() },
    ...(hideMail ? [] : [{ id: "mail", label: say.mail, icon: <MessageIcon />, onSelect: mail }]),
    ...choices,
  ];
  const done = Boolean(parts?.confirms) && said === "copied";
  const sign = (
    <Stack
      at={done ? 1 : 0}
      still={still}
      items={[<ShareIcon key="share" size="1.15em" />, <CheckIcon key="done" size="1.15em" />]}
    />
  );
  return (
    <>
      <span data-kazi="" ref={anchor} id={`${id}-by`} className="inline-flex max-w-full">
        <Button
          {...props}
          variant={variant}
          icon={label && parts?.confirms ? undefined : sign}
          aria-label={label ? undefined : (props["aria-label"] ?? "Share")}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented || (!open && parts?.onOpen?.({ url: address(), title }))) return;
            setOpen(!open);
          }}
          onKeyDown={(event) => {
            props.onKeyDown?.(event);
            if (event.key !== "ArrowDown" || open) return;
            event.preventDefault();
            setOpen(true);
          }}
        >
          {label ? (
            parts?.confirms ? (
              <Sayings lead={sign} at={done ? 1 : 0} still={still} items={[label, say.copied]} />
            ) : (
              label
            )
          ) : undefined}
        </Button>
      </span>
      <span data-kazi="" role="status" className="sr-only">
        {said && say[said]}
      </span>
      {open && (
        <div
          ref={panel}
          id={id}
          popover="manual"
          role="menu"
          aria-label={label || "Share"}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Tab") setOpen(false);
            else keys(event);
          }}
          {...dress(looks, popupShape(still), "min-w-48 p-1")}
        >
          {rows.map((choice, index) => (
            <MenuRow key={choice.id} item={choice} index={index} onPress={() => take(choice)} />
          ))}
        </div>
      )}
    </>
  );
}
