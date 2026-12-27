"use client";

import { SavedBase, type SavedBaseProps, type WishlistItem } from "./parts/saved-base";

export type { WishlistItem };
export type WishlistProps = SavedBaseProps;

export function Wishlist(props: WishlistProps) {
  return <SavedBase {...props} />;
}
