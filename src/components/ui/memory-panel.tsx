"use client";

import { MemoryBase, type MemoryBaseProps } from "./parts/memory-base";

export type MemoryPanelProps = MemoryBaseProps;

/** What an assistant remembers, for people to change, to switch off or to forget. */
export function MemoryPanel(props: MemoryPanelProps) {
  return <MemoryBase {...props} />;
}
