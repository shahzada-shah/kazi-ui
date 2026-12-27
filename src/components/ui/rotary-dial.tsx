"use client";

import { DialBase, type DialBaseProps } from "./parts/dial-base";

export type RotaryDialProps = DialBaseProps;

export function RotaryDial(props: RotaryDialProps) {
  return <DialBase {...props} />;
}
