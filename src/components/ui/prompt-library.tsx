"use client";

import { PromptsBase, type PromptsBaseProps } from "./parts/prompts-base";

export type PromptLibraryProps = PromptsBaseProps;

/** Prompts to start from, to look at before you take one. */
export function PromptLibrary(props: PromptLibraryProps) {
  return <PromptsBase {...props} />;
}
