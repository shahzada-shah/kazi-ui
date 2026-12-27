"use client";

import { RefreshBase, type RefreshBaseProps } from "./parts/refresh-base";

export type PullToRefreshProps = RefreshBaseProps;

export function PullToRefresh(props: PullToRefreshProps) {
  return <RefreshBase {...props} />;
}
