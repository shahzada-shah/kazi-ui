"use client";

import { ToolbarBase, type DataFacet, type DataView, type ToolbarBaseProps } from "./parts/toolbar-base";

export type { DataFacet, DataView };
export type DataToolbarProps = ToolbarBaseProps;

export function DataToolbar(props: DataToolbarProps) {
  return <ToolbarBase {...props} />;
}
