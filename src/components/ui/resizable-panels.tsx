"use client";

import { PanelsBase, type Panel, type PanelsBaseProps } from "./parts/panels-base";

export type ResizablePanel = Panel;
export type ResizablePanelsProps = PanelsBaseProps;

export function ResizablePanels(props: ResizablePanelsProps) {
  return <PanelsBase {...props} />;
}
