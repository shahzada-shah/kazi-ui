"use client";

import { useRef, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { line, useStill } from "./button-parts";
import { Thumb } from "./cart-base";
import { money } from "./money";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { TrashIcon } from "./signs";

export type WishlistItem = {
  id: string;
  name: string;
  /** Its size, its color or the like. */
  detail?: string;
  picture?: string;
  price: number;
  /** Where it is in the shop. */
  href?: string;
};
export type SavedBaseProps<Item extends WishlistItem = WishlistItem> = Omit<SettingCardProps, "defaultValue"> & {
  /** What is on the list, when you keep it yourself. */
  items?: readonly Item[];
  /** What is on it at the start. */
  defaultItems?: readonly Item[];
  /** Runs with everything that is left, on every change. */
  onItemsChange?: (items: readonly Item[]) => void;
  /** Puts one in the cart. With a promise it waits. It then leaves the list. */
  onMoveToCart?: (item: Item) => void | Promise<unknown>;
  /** What the prices are in, such as `EUR`. */
  currency?: string;
  /** How numbers are written, such as `de-DE`. */
  locale?: string;
  /** What it says when nothing is on it. */
  empty?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  cart: "Move to cart",
  remove: "Remove",
  moved: "is in the cart",
  removed: "is off the list",
  failed: "That did not work. Try again.",
};
const NONE: readonly never[] = [];

export function SavedBase<Item extends WishlistItem>({
  title = "Wishlist",
  items,
  defaultItems = NONE,
  onItemsChange,
  onMoveToCart,
  currency = "USD",
  locale = "en-US",
  empty = "Nothing saved yet",
  labels,
  end,
  gone,
  ...props
}: SavedBaseProps<Item> & {
  end?: ReactNode;
  /** What it says of one that cannot be bought right now. */
  gone?: (item: Item) => string | undefined;
}) {
  const say = { ...words, ...labels };
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const list = useRef<HTMLUListElement>(null);
  const [kept, setKept] = useKept(items, defaultItems, onItemsChange);
  const [state, setState] = useState<{ id: string; is: "busy" | "failed" } | null>(null);
  const [said, setSaid] = useState("");
  useReflow(list, !still);
  const drop = (item: Item, what: string) => {
    setKept(kept.filter((each) => each.id !== item.id));
    setSaid(`${item.name} ${what}`);
    // Its buttons go with it.
    list.current?.focus({ preventScroll: true });
  };
  async function move(item: Item) {
    if (state?.is === "busy") return;
    setState({ id: item.id, is: "busy" });
    try {
      await onMoveToCart?.(item);
      drop(item, say.moved);
      setState(null);
    } catch {
      setState({ id: item.id, is: "failed" });
    }
  }
  return (
    <SettingCard {...props} title={title} name="Wishlist" said={said} end={end}>
      <ul
        ref={list}
        role="list"
        tabIndex={-1}
        aria-label={typeof title === "string" ? title : "Wishlist"}
        className="@container relative m-0 list-none p-0 outline-none"
      >
        {kept.map((item) => {
          const off = gone?.(item);
          const now = state?.id === item.id ? state.is : undefined;
          return (
            <li key={item.id} data-flow={item.id} className={cn(settingRow, "flex gap-3.5 bg-(--btn-panel)")}>
              <Thumb src={item.picture} className={cn("size-16", off && "opacity-50 grayscale")} />
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2.5">
                <div className="grid min-w-0 flex-1 basis-32 gap-0.5 leading-snug">
                  {item.href ? (
                    <a
                      href={item.href}
                      className={cn(
                        "w-fit max-w-full truncate rounded-[2px] font-medium text-inherit no-underline underline-offset-3 hover:underline",
                        line,
                      )}
                    >
                      {item.name}
                    </a>
                  ) : (
                    <span className="truncate font-medium">{item.name}</span>
                  )}
                  {item.detail && <span className="truncate text-[0.8125rem] text-(--btn-muted)">{item.detail}</span>}
                  <span className="flex flex-wrap gap-x-2 tabular-nums">
                    <span className={cn(off && "text-(--btn-muted)")}>{money(item.price, currency, locale, true)}</span>
                    {off && <span className="text-(--btn-muted)">{off}</span>}
                  </span>
                  {now === "failed" && (
                    <span role="alert" className="text-[0.8125rem] text-(--btn-red)">
                      {say.failed}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {onMoveToCart && (
                    <Button
                      {...looks}
                      size="small"
                      variant="soft"
                      aria-label={`${say.cart}: ${item.name}`}
                      busy={now === "busy"}
                      disabled={off}
                      onClick={() => void move(item)}
                    >
                      {say.cart}
                    </Button>
                  )}
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    aria-label={`${say.remove} ${item.name}`}
                    icon={<TrashIcon />}
                    onClick={() => drop(item, say.removed)}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {kept.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
