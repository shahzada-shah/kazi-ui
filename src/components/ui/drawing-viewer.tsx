"use client";

import { DrawingBase, type DrawingBaseProps, type DrawingShape } from "./parts/drawing-base";

export type { DrawingShape };
export type DrawingViewerProps = DrawingBaseProps;

export function DrawingViewer(props: DrawingViewerProps) {
  return <DrawingBase {...props} />;
}
