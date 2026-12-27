"use client";

import { GaugeBase, type GaugeBaseProps } from "./parts/gauge-base";

export type GaugeProps = GaugeBaseProps;

export function Gauge(props: GaugeProps) {
  return <GaugeBase {...props} />;
}
