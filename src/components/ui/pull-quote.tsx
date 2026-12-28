"use client";

import { QuoteBase, type QuoteBaseProps } from "./parts/quote-base";

export type PullQuoteProps = QuoteBaseProps;

export function PullQuote(props: PullQuoteProps) {
  return <QuoteBase {...props} />;
}
