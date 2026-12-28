"use client";

import { SetpointBase, type SetpointBaseProps } from "./parts/setpoint-base";

export type SetpointFieldProps = SetpointBaseProps;

export function SetpointField(props: SetpointFieldProps) {
  return <SetpointBase {...props} />;
}
