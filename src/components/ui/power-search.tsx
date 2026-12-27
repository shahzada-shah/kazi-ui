"use client";

import {
  FacetBase,
  type FacetBaseProps,
  type PowerSearchValue,
  type SearchFacet,
  type SearchToken,
} from "./parts/facet-base";

export type { PowerSearchValue, SearchFacet, SearchToken };
export type PowerSearchProps = FacetBaseProps;

export function PowerSearch(props: PowerSearchProps) {
  return <FacetBase {...props} />;
}
