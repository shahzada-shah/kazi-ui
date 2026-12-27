"use client";

import { AccessBase, type AccessBaseProps, type AccessPerson, type AccessRole } from "./parts/access-base";

export type { AccessPerson, AccessRole };
export type ShareAccessProps = AccessBaseProps;

/** Who can come in, and what they may do. */
export function ShareAccess(props: ShareAccessProps) {
  return <AccessBase {...props} />;
}
