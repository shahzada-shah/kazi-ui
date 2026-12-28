"use client";

import { ScopeBase, type ScopeBaseProps, type ScopeChannel } from "./parts/scope-base";

export type { ScopeChannel };
export type OscilloscopeProps = ScopeBaseProps;

export function Oscilloscope(props: OscilloscopeProps) {
  return <ScopeBase {...props} />;
}
