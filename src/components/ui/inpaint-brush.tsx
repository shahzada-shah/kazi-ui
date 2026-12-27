"use client";

import { BrushBase, type BrushBaseProps, type MaskMark } from "./parts/brush-base";

export type { MaskMark };
export type InpaintBrushProps = BrushBaseProps;

export function InpaintBrush(props: InpaintBrushProps) {
  return <BrushBase {...props} />;
}
