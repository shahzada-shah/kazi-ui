"use client";

import { PagesBase, type FilePage, type PagesBaseProps } from "./parts/pages-base";

export type { FilePage };
export type FilePreviewProps = PagesBaseProps;

export function FilePreview(props: FilePreviewProps) {
  return <PagesBase {...props} />;
}
