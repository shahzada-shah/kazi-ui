"use client";

import { SecretBase, type SecretBaseProps } from "./parts/secret-base";

export type SecretFieldProps = SecretBaseProps;

export function SecretField(props: SecretFieldProps) {
  return <SecretBase {...props} />;
}
