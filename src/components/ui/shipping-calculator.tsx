"use client";

import {
  ShippingBase,
  type ShippingBaseProps,
  type ShippingDestination,
  type ShippingOption,
} from "./parts/shipping-base";

export type { ShippingDestination, ShippingOption };
export type ShippingCalculatorProps = ShippingBaseProps;

export function ShippingCalculator(props: ShippingCalculatorProps) {
  return <ShippingBase {...props} />;
}
