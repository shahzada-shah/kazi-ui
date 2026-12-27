"use client";

import { TransferBase, type TransferBaseProps, type TransferItem } from "./parts/transfer-base";

export type { TransferItem };
export type TransferListProps = TransferBaseProps;

export function TransferList(props: TransferListProps) {
  return <TransferBase {...props} />;
}
