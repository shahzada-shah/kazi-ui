"use client";

import { RailBase, type PreviewItem, type RailBaseProps } from "./parts/rail-base";

export type { PreviewItem };
export type PreviewRailProps = RailBaseProps;

export function PreviewRail(props: PreviewRailProps) {
  return <RailBase {...props} />;
}
