"use client";

import { CardsBase, type CardBrand, type CardDetails, type CardsBaseProps, type SavedCard } from "./parts/cards-base";

export type { CardBrand, CardDetails, SavedCard };
export type PaymentMethodsProps = CardsBaseProps;

export function PaymentMethods(props: PaymentMethodsProps) {
  return <CardsBase {...props} />;
}
