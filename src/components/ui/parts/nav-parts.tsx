"use client";

import type { ReactNode } from "react";

/** One place to go. */
export type NavItem = {
  label: string;
  href?: string;
  icon?: ReactNode;
  /** The page people are on. */
  current?: boolean;
};

/** A place to go, with the words that lead there. Without an address it is only words. */
export function Go({
  item,
  className,
  children,
  ...props
}: {
  item: NavItem;
  className: string;
  children?: ReactNode;
  "data-item"?: number;
  "data-glide"?: string;
}) {
  const inside = children ?? (
    <>
      {item.icon}
      {item.label}
    </>
  );
  return item.href ? (
    <a {...props} href={item.href} aria-current={item.current ? "page" : undefined} className={className}>
      {inside}
    </a>
  ) : (
    <span data-item={props["data-item"]} aria-current={item.current ? "page" : undefined} className={className}>
      {inside}
    </span>
  );
}
