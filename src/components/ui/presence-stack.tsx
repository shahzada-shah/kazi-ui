"use client";

import { PresenceBase, type PresenceBaseProps, type PresentPerson } from "./parts/presence-base";

export type { PresentPerson };
export type PresenceStackProps = PresenceBaseProps;

/** Who is here now, and what they are doing. */
export function PresenceStack(props: PresenceStackProps) {
  return <PresenceBase {...props} />;
}
