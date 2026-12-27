"use client";

import { DeckBase, type DeckBaseProps, type SwipeAnswer, type SwipeCard } from "./parts/deck-base";

export type { SwipeAnswer, SwipeCard };
export type SwipeDeckProps = DeckBaseProps;

export function SwipeDeck(props: SwipeDeckProps) {
  return <DeckBase {...props} />;
}
