"use client";

import { ProposalBase, type ProposalBaseProps, type SuggestionState } from "./parts/proposal-base";

export type { SuggestionState };
export type SuggestionBannerProps = ProposalBaseProps;

export function SuggestionBanner(props: SuggestionBannerProps) {
  return <ProposalBase {...props} />;
}
