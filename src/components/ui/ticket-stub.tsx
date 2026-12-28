"use client";

import { TicketBase, type TicketBaseProps, type TicketField } from "./parts/ticket-base";

export type { TicketField };
export type TicketStubProps = TicketBaseProps;

export function TicketStub(props: TicketStubProps) {
  return <TicketBase {...props} />;
}
