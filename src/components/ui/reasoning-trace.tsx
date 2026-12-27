"use client";

import { TraceBase, type TraceBaseProps, type TraceStep } from "./parts/trace-base";

export type { TraceStep };
export type ReasoningTraceProps = TraceBaseProps;

export function ReasoningTrace(props: ReasoningTraceProps) {
  return <TraceBase {...props} />;
}
