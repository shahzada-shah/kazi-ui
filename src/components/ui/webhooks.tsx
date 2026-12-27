"use client";

import { WebhooksBase, type WebhooksBaseProps } from "./parts/hooks-base";

export type WebhooksProps = WebhooksBaseProps;

/** The addresses an app tells of what happens, and what came back from each. */
export function Webhooks(props: WebhooksProps) {
  return <WebhooksBase {...props} />;
}
