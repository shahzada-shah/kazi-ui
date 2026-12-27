"use client";

import {
  InvoiceBase,
  type InvoiceBaseProps,
  type InvoiceLine,
  type InvoiceParty,
  type InvoiceRow,
  type InvoiceStatus,
} from "./parts/invoice-base";

export type { InvoiceLine, InvoiceParty, InvoiceRow, InvoiceStatus };
export type InvoiceCardProps = InvoiceBaseProps;

export function InvoiceCard(props: InvoiceCardProps) {
  return <InvoiceBase {...props} />;
}
