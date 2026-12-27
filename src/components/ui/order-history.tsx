"use client";

import { OrdersBase, type Order, type OrderItem, type OrdersBaseProps, type OrderState } from "./parts/orders-base";

export type { Order, OrderItem, OrderState };
export type OrderHistoryProps = OrdersBaseProps;

export function OrderHistory(props: OrderHistoryProps) {
  return <OrdersBase {...props} />;
}
