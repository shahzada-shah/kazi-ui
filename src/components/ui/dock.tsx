"use client";

import { DockBase, type DockBaseProps, type DockItem } from "./parts/dock-base";

export type { DockItem };
export type DockProps = DockBaseProps;

export function Dock(props: DockProps) {
  return <DockBase {...props} />;
}
