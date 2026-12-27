"use client";

import { ExtractedBase, type ExtractedBaseProps } from "./parts/extracted-base";

export type DocumentFieldsProps = ExtractedBaseProps;

/** What was read from a page, next to the page. Each field shows where it was found, and can be corrected. */
export function DocumentFields(props: DocumentFieldsProps) {
  return <ExtractedBase {...props} />;
}
