"use client";

import { RingsBase, type RingsBaseProps } from "./parts/rings-base";

export type ActivityRingsProps = RingsBaseProps;

/** A few goals at once, each a ring that closes. */
export function ActivityRings(props: ActivityRingsProps) {
  return <RingsBase {...props} />;
}
