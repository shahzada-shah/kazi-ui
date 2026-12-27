"use client";

import type { ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { InfoIcon } from "./parts/signs";
import { Popover } from "./popover";
import { TextLink } from "./typography";

export type InfoTipProps = Look & {
  /** What it explains. */
  children?: ReactNode;
  /** What the explanation is about. It is read out as the name of the button too. */
  title?: string;
  /** A place to read more. */
  href?: string;
  /** What the link says. */
  linkLabel?: string;
  /** What the button is called when there is no title. */
  label?: string;
  /** The side it opens on, when there is room. */
  side?: "top" | "bottom";
  /** The edge it lines up with. */
  align?: "start" | "center" | "end";
  /** Your own classes for the button. */
  className?: string;
  /** Styles of your own, on the button. */
  style?: React.CSSProperties;
};

/** A small button beside something that needs a word more. A press opens it, so it works on a phone too. */
export function InfoTip({
  children,
  title,
  href,
  linkLabel = "Read more",
  label = "What is this?",
  side = "top",
  align = "center",
  className,
  style,
  accent,
  theme,
  motion,
  corners,
}: InfoTipProps) {
  const looks = { accent, theme, motion, corners };
  return (
    <Popover
      {...looks}
      side={side}
      align={align}
      title={title}
      label={label}
      className="w-64 p-3 text-[0.8125rem]"
      content={
        <>
          <div className="text-pretty text-(--btn-muted)">{children}</div>
          {href && (
            <TextLink href={href} underline="always" className="mt-2 inline-block">
              {linkLabel}
            </TextLink>
          )}
        </>
      }
    >
      <Button
        {...looks}
        size="small"
        variant="quiet"
        icon={<InfoIcon className="size-3.5!" />}
        aria-label={title ? `About ${title}` : label}
        className={className ?? "size-6! text-(--btn-muted)"}
        style={style}
      />
    </Popover>
  );
}
