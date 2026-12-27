"use client";

import { CurrencyBase, type CurrencyBaseProps } from "./parts/currency-base";

export type CurrencyInputProps = CurrencyBaseProps;

export function CurrencyInput(props: CurrencyInputProps) {
  return <CurrencyBase {...props} />;
}
