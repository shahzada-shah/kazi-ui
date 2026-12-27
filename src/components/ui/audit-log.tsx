"use client";

import { AuditBase, type AuditBaseProps, type AuditEvent } from "./parts/audit-base";

export type { AuditEvent };
export type AuditLogProps = AuditBaseProps;

export function AuditLog(props: AuditLogProps) {
  return <AuditBase {...props} />;
}
