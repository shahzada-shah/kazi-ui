"use client";

import { RenewalsBase, type RenewalsBaseProps, type Subscription } from "./parts/renewals-base";

export type { Subscription };
export type SubscriptionCalendarProps = RenewalsBaseProps;

export function SubscriptionCalendar(props: SubscriptionCalendarProps) {
  return <RenewalsBase {...props} />;
}
