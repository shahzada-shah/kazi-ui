"use client";

import { DevicesBase, type DevicesBaseProps } from "./parts/devices-base";

export type ActiveSessionsProps = DevicesBaseProps;

/** Every device someone is signed in on, with a way to sign each out. */
export function ActiveSessions(props: ActiveSessionsProps) {
  return <DevicesBase {...props} />;
}
