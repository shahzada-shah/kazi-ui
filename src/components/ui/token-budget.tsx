"use client";

import { TokensBase, type TokensBaseProps } from "./parts/tokens-base";

export type TokenBudgetProps = TokensBaseProps;

/** The tokens a run used, and about what they cost, by step or by model. */
export function TokenBudget(props: TokenBudgetProps) {
  return <TokensBase {...props} />;
}
