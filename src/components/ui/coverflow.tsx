"use client";

import { CoverflowBase, type Cover, type CoverflowBaseProps } from "./parts/coverflow-base";

export type { Cover };
export type CoverflowProps = CoverflowBaseProps;

export function Coverflow(props: CoverflowProps) {
  return <CoverflowBase {...props} />;
}
