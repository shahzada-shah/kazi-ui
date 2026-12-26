"use client";

import { SwellBase, type SwellBaseProps, type SwellOrigin } from "./parts/swell-base";

export type { SwellOrigin };

export type SwellProps = Omit<SwellBaseProps, "accent">;

/** A ball of glass with ripples that travel across it: black on a dark page and clear on a light one. */
export function Swell(props: SwellProps) {
  return <SwellBase {...props} />;
}
