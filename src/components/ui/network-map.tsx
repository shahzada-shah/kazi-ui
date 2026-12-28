"use client";

import {
  NetworkBase,
  type LinkState,
  type NetworkBaseProps,
  type NetworkLink,
  type NetworkNode,
  type NetworkZone,
} from "./parts/network-base";

export type { LinkState, NetworkLink, NetworkNode, NetworkZone };
export type NetworkMapProps = NetworkBaseProps;

export function NetworkMap(props: NetworkMapProps) {
  return <NetworkBase {...props} />;
}
