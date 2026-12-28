"use client";

import { SearchPreviewBase, type SearchPreviewBaseProps } from "./parts/search-preview-base";

export type SearchPreviewProps = SearchPreviewBaseProps;

export function SearchPreview(props: SearchPreviewProps) {
  return <SearchPreviewBase {...props} />;
}
