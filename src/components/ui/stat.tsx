"use client";

import { StatBase, type StatBaseProps } from "./parts/stat-base";

export type StatProps = StatBaseProps;

export function Stat(props: StatProps) {
  return <StatBase {...props} />;
}
