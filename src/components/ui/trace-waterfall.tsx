"use client";

import { WaterfallBase, type TraceSpan, type WaterfallBaseProps } from "./parts/waterfall-base";

export type { TraceSpan };
export type TraceWaterfallProps = WaterfallBaseProps;

export function TraceWaterfall(props: TraceWaterfallProps) {
  return <WaterfallBase {...props} />;
}
