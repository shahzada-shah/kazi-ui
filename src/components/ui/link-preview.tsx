"use client";

import { UnfurlBase, type UnfurlBaseProps } from "./parts/unfurl-base";

export type LinkPreviewProps = UnfurlBaseProps;

/** What is behind a link, from what your app knows about it. */
export function LinkPreview(props: LinkPreviewProps) {
  return <UnfurlBase {...props} />;
}
