"use client";

import { RolesBase, type RolesBaseProps } from "./parts/roles-base";

export type PermissionsMatrixProps = RolesBaseProps;

/** Who may do what, with every change in words before it is saved. */
export function PermissionsMatrix(props: PermissionsMatrixProps) {
  return <RolesBase {...props} />;
}
