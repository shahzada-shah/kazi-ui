"use client";

import type { MapBounds } from "@/lib/globe";
import { MapBase, type MapBaseProps, type MapPlace } from "./parts/map-base";

export type { MapBounds, MapPlace };
export type MapViewProps = MapBaseProps;

export function MapView(props: MapViewProps) {
  return <MapBase {...props} />;
}
