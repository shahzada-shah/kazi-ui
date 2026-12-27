"use client";

import { BarsBase, type BarsBaseProps } from "./parts/bars-base";

export type BarListProps = BarsBaseProps;

/** The largest first, each with a bar behind its name. */
export function BarList(props: BarListProps) {
  return <BarsBase {...props} />;
}
