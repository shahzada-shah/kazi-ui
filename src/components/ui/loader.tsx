"use client";

import { LoaderBase, type LoaderBaseProps } from "./parts/loader-base";

export type LoaderProps = LoaderBaseProps;

export function Loader(props: LoaderProps) {
  return <LoaderBase {...props} />;
}
