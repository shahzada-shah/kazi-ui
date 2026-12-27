"use client";

import { VariationsBase, type Variation, type VariationsBaseProps } from "./parts/variations-base";

export type { Variation };
export type VariationsGridProps = VariationsBaseProps;

export function VariationsGrid(props: VariationsGridProps) {
  return <VariationsBase {...props} />;
}
