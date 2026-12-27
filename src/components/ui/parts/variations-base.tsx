"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { lineAround, realInput } from "./choice-parts";
import { dress } from "./dress";
import { CheckIcon, HeartIcon, RefreshIcon } from "./signs";
import { Skeleton } from "../skeleton";

export type Variation = {
  id: string;
  /** What it is called. Left out, it is a letter. */
  name?: string;
  /** Its picture. */
  picture?: string;
  /** What the picture shows. */
  alt?: string;
  /** A draft or a layout in place of a picture. */
  content?: ReactNode;
  /** It is being made. */
  busy?: boolean;
};
export type VariationsBaseProps<Item extends Variation = Variation> = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> &
  Look & {
    /** Two to four of them. */
    items?: readonly Item[];
    /** The one that is chosen, when you keep it yourself. */
    value?: string | null;
    /** The one that is chosen at the start. */
    defaultValue?: string | null;
    /** Runs when another one is chosen. */
    onValueChange?: (id: string) => void;
    /** The ones people like, when you keep them yourself. */
    favorites?: readonly string[];
    /** The ones people like at the start. */
    defaultFavorites?: readonly string[];
    /** Runs when they change. With it, or with a start, each one gets a heart. */
    onFavoritesChange?: (ids: readonly string[]) => void;
    /** Makes one of them again. Without it, there is no button for that. */
    onRegenerate?: (id: string) => void;
    /** The shape of each, such as `4 / 3`. */
    ratio?: string;
    /** What is chosen, for screen readers. */
    label?: string;
  };

const NONE: readonly never[] = [];

export type VariationsParts<Item> = {
  /** Draws the picture of one. */
  picture?: (item: Item, name: string) => ReactNode;
  /** More buttons under one. */
  tools?: (item: Item, name: string) => ReactNode;
  /** Under all of them. */
  foot?: ReactNode;
};

export function VariationsBase<Item extends Variation>({
  items = NONE,
  value,
  defaultValue = null,
  onValueChange,
  favorites,
  defaultFavorites,
  onFavoritesChange,
  onRegenerate,
  ratio = "4 / 3",
  label = "Variations",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: VariationsBaseProps<Item> & { parts?: VariationsParts<Item> }) {
  const group = useId();
  const looks = { accent, theme, motion, corners };
  const [picked, setPicked] = useKept<string | null>(
    value,
    defaultValue,
    (next) => next !== null && onValueChange?.(next),
  );
  const [liked, setLiked] = useKept<readonly string[]>(favorites, defaultFavorites ?? NONE, onFavoritesChange);
  const hearts = favorites !== undefined || defaultFavorites !== undefined || onFavoritesChange !== undefined;
  return (
    <div {...props} {...dress({ ...looks, className, style }, "@container w-full min-w-0 text-start text-sm")}>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn(
          "grid gap-3",
          items.length > 1 && "@sm:grid-cols-2",
          items.length === 3 && "@2xl:grid-cols-3",
          items.length > 3 && "@4xl:grid-cols-4",
        )}
      >
        {items.map((item, index) => {
          const name = item.name ?? String.fromCharCode(65 + index);
          const on = item.id === picked;
          const like = liked.includes(item.id);
          return (
            <div
              key={item.id}
              className={cn(
                "min-w-0 overflow-clip rounded-[min(0.75rem,var(--btn-corner))] border bg-(--btn-panel) transition-colors duration-150",
                on ? "border-(--btn-tone)" : "border-(--btn-line) hover:border-(--btn-faint)",
              )}
            >
              <label className={cn("relative block cursor-pointer", lineAround, "-outline-offset-2")}>
                <span className="relative block overflow-clip bg-(--btn-soft)" style={{ aspectRatio: ratio }}>
                  {item.busy ? (
                    <Skeleton {...looks} shape="block" className="absolute inset-0 size-full rounded-none" />
                  ) : (
                    (parts?.picture?.(item, name) ??
                    (item.picture ? (
                      <img
                        src={item.picture}
                        alt={item.alt ?? ""}
                        className="absolute inset-0 size-full object-cover"
                      />
                    ) : (
                      <span className="block h-full overflow-hidden py-2 ps-10 pe-4 leading-relaxed">
                        {item.content}
                      </span>
                    )))
                  )}
                </span>
                <input
                  type="radio"
                  name={group}
                  aria-label={name}
                  checked={on}
                  disabled={item.busy}
                  onChange={() => setPicked(item.id)}
                  className={cn(realInput, "inset-0 size-full pointer-coarse:inset-0 pointer-coarse:size-full")}
                />
                {!item.busy && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute start-2.5 top-2.5 grid size-5 place-items-center rounded-full border transition-colors duration-150",
                      on
                        ? "border-(--btn-solid) bg-(--btn-solid) text-(--btn-on)"
                        : "border-(--btn-faint) bg-(--btn-panel)",
                    )}
                  >
                    {on && <CheckIcon className="size-3" weight="bold" />}
                  </span>
                )}
              </label>
              <div className="flex min-h-10 items-center gap-0.5 border-t border-(--btn-line) ps-3 pe-1.5">
                <span className="min-w-0 flex-1 truncate font-medium">
                  {name}
                  {item.busy && (
                    <span role="status" className="font-normal text-(--btn-muted)">
                      , on its way
                    </span>
                  )}
                </span>
                {parts?.tools?.(item, name)}
                {hearts && (
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    aria-pressed={like}
                    aria-label={`Like ${name}`}
                    disabled={item.busy}
                    icon={<HeartIcon className={like ? "fill-current" : "text-(--btn-muted)"} />}
                    onClick={() => setLiked(like ? liked.filter((id) => id !== item.id) : [...liked, item.id])}
                  />
                )}
                {onRegenerate && (
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    aria-label={`Make ${name} again`}
                    disabled={item.busy}
                    icon={<RefreshIcon className="text-(--btn-muted)" />}
                    onClick={() => onRegenerate(item.id)}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      {parts?.foot}
    </div>
  );
}
