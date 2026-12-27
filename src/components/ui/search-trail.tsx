"use client";

import { SearchesBase, type SearchesBaseProps, type SearchSource, type SearchStep } from "./parts/searches-base";

export type { SearchSource, SearchStep };
export type SearchTrailProps = SearchesBaseProps;

export function SearchTrail(props: SearchTrailProps) {
  return <SearchesBase {...props} />;
}
