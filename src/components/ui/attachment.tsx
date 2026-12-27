"use client";

import { AttachmentBase, type AttachmentBaseProps } from "./parts/attachment-base";

export type AttachmentProps = AttachmentBaseProps;

export function Attachment(props: AttachmentProps) {
  return <AttachmentBase {...props} />;
}
