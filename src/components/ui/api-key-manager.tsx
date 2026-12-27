"use client";

import { ApiKeysBase, type ApiKeysBaseProps } from "./parts/api-keys-base";

export type ApiKeyManagerProps = ApiKeysBaseProps;

/** The keys of an account, to make, to change and to stop. A new one is shown once. */
export function ApiKeyManager(props: ApiKeyManagerProps) {
  return <ApiKeysBase {...props} />;
}
