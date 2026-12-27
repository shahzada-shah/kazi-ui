"use client";

import { FolderBase, type FolderBaseProps, type FolderFile } from "./parts/folder-base";

export type { FolderFile };
export type FolderPreviewProps = FolderBaseProps;

export function FolderPreview(props: FolderPreviewProps) {
  return <FolderBase {...props} />;
}
