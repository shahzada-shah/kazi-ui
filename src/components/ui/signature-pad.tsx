"use client";

import { SignatureBase, type SignatureBaseProps, type SignatureValue } from "./parts/signature-base";

export type { SignatureValue };
export type SignaturePadProps = SignatureBaseProps;

export function SignaturePad(props: SignaturePadProps) {
  return <SignatureBase {...props} />;
}
