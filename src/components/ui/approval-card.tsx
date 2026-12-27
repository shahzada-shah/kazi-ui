"use client";

import { ApprovalBase, type ApprovalBaseProps } from "./parts/approval-base";

export type ApprovalCardProps = ApprovalBaseProps;

export function ApprovalCard(props: ApprovalCardProps) {
  return <ApprovalBase {...props} />;
}
