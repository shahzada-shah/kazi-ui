"use client";

import { HotspotsBase, type Hotspot, type HotspotsBaseProps } from "./parts/hotspots-base";

export type { Hotspot };
export type ImageHotspotsProps = HotspotsBaseProps;

export function ImageHotspots(props: ImageHotspotsProps) {
  return <HotspotsBase {...props} />;
}
