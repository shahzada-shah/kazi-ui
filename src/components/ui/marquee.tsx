"use client";

import { MarqueeBase, type MarqueeBaseProps } from "./parts/marquee-base";

export type MarqueeProps = MarqueeBaseProps;

export function Marquee(props: MarqueeProps) {
  return <MarqueeBase {...props} />;
}
