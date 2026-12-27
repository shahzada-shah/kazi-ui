"use client";

import { RequestsBase, type ApprovalAnswer, type ApprovalRequest, type RequestsBaseProps } from "./parts/requests-base";

export type { ApprovalAnswer, ApprovalRequest };
export type ApprovalsInboxProps = RequestsBaseProps;

export function ApprovalsInbox(props: ApprovalsInboxProps) {
  return <RequestsBase {...props} />;
}
