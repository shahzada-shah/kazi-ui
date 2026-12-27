"use client";

import { PillBase, type PillBaseProps } from "./parts/pill-base";

export type LiveStatusPillProps = PillBaseProps;

export function LiveStatusPill(props: LiveStatusPillProps) {
  return <PillBase {...props} />;
}
