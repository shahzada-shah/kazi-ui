"use client";

import { SignalsBase, type Signal, type SignalsBaseProps } from "./parts/signals-base";

export type { Signal };
export type SignalRecorderProps = SignalsBaseProps;

export function SignalRecorder(props: SignalRecorderProps) {
  return <SignalsBase {...props} />;
}
