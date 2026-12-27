"use client";

import { ComposerBase, type ComposerBaseProps } from "./parts/composer-base";

export type PromptComposerProps = ComposerBaseProps;

export function PromptComposer(props: PromptComposerProps) {
  return <ComposerBase {...props} />;
}
