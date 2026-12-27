"use client";

import { AnchorBase, type AnchorBaseProps } from "./parts/anchor-base";

export type AnchorItem = {
  label: string;
  /** The id of the part it goes to, with or without the `#`. */
  href: string;
  /** Parts of that part. */
  items?: readonly Omit<AnchorItem, "items">[];
};

export type AnchorNavigationProps = AnchorBaseProps & {
  /** The parts of the page, by the id of each. */
  items?: readonly AnchorItem[];
};

export function AnchorNavigation({ items = [], ...props }: AnchorNavigationProps) {
  return (
    <AnchorBase
      {...props}
      rows={items.flatMap(({ items: inner = [], ...item }) => [
        { ...item, depth: 0 },
        ...inner.map((each) => ({ ...each, depth: 1 })),
      ])}
    />
  );
}
