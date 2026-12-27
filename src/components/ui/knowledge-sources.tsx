"use client";

import { SourcesBase, type SourcesBaseProps } from "./parts/sources-base";

export type KnowledgeSourcesProps = SourcesBaseProps;

/** The files and pages an assistant answers from, and how far each has been read. */
export function KnowledgeSources(props: KnowledgeSourcesProps) {
  return <SourcesBase {...props} />;
}
