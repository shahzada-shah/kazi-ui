"use client";

import { InventoryBase, type InventoryBaseProps, type InventoryItem } from "./parts/inventory-base";

export type { InventoryItem };
export type InventoryGridProps = InventoryBaseProps;

export function InventoryGrid(props: InventoryGridProps) {
  return <InventoryBase {...props} />;
}
