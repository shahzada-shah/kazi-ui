"use client";

import { CartBase, type CartBaseProps, type CartItem, type CartRow } from "./parts/cart-base";

export type { CartItem, CartRow };
export type CartSummaryProps = CartBaseProps;

export function CartSummary(props: CartSummaryProps) {
  return <CartBase {...props} />;
}
