"use client";

import { ZoomBase, type ZoomBaseProps } from "./parts/zoom-base";

export type ImageZoomProps = ZoomBaseProps;

export function ImageZoom(props: ImageZoomProps) {
  return <ZoomBase {...props} />;
}
