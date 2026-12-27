"use client";

import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Input } from "../input";
import { fact, line, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { money } from "./money";
import { ImageIcon, TrashIcon } from "./signs";

export type CartItem = {
  id: string;
  /** What it is. */
  name: string;
  /** Which one, such as its size and color. */
  detail?: ReactNode;
  /** What one costs. */
  price: number;
  quantity: number;
  /** The most people can take. */
  max?: number;
  picture?: string;
  /** Makes the name a link. */
  href?: string;
};
export type CartRow = {
  label: string;
  /** An amount counts in the total. Words, such as `At checkout`, do not. */ value: number | string;
};
export type CartBaseProps = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** What is in it, when you keep it yourself. */
    items?: readonly CartItem[];
    /** What is in it at the start. */
    defaultItems?: readonly CartItem[];
    /** Runs with all of it when a number changes, or something is taken out. */
    onItemsChange?: (items: readonly CartItem[]) => void;
    /** What comes on top of the subtotal, such as shipping and tax. */
    rows?: readonly CartRow[];
    /** Room for a Promo Code Input. */
    promo?: ReactNode;
    /** Stands at the end, such as a Button to pay. */
    action?: ReactNode;
    /** What stands over it. */
    title?: string;
    /** Only shows it: nothing can be changed. */
    readOnly?: boolean;
    /** What it says when nothing is in it. */
    empty?: ReactNode;
    /** The currency, such as `USD`. */
    currency?: string;
    /** The language of the amounts. */
    locale?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  subtotal: "Subtotal",
  total: "Total",
  remove: "Remove",
  quantity: "How many",
  free: "Free",
  each: "each",
};
const NONE: readonly CartItem[] = [];

export const Thumb = ({ src, className }: { src?: string; className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "grid shrink-0 place-items-center overflow-clip rounded-[min(0.5rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-soft) text-(--btn-muted)",
      className,
    )}
  >
    {src ? <img src={src} alt="" className="size-full object-cover" /> : <ImageIcon className="size-4" />}
  </span>
);

export type CartParts = {
  /** Between the title and the rows. It gets the subtotal. */
  head?: (subtotal: number) => ReactNode;
  /** Beside the button that takes one out. */
  beside?: (item: CartItem, take: () => void) => ReactNode;
  /** Under the rows that are bought. */
  under?: (put: (item: CartItem) => void) => ReactNode;
};
export function CartBase({
  items,
  defaultItems = NONE,
  onItemsChange,
  rows = [],
  promo,
  action,
  title = "Your cart",
  readOnly = false,
  empty = "Nothing in it yet",
  currency = "USD",
  locale = "en-US",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: CartBaseProps & { parts?: CartParts }) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [kept, setKept] = useKept(items, defaultItems, onItemsChange);
  const [said, setSaid] = useState("");
  useReflow(list, !still);
  const pay = (value: number) => money(value, currency, locale, true);
  const subtotal = kept.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
  const total = rows.reduce((sum, { value }) => sum + (typeof value === "number" ? value : 0), subtotal);
  const count = kept.reduce((sum, { quantity }) => sum + quantity, 0);
  const take = (item: CartItem) => {
    setKept(kept.filter((each) => each.id !== item.id));
    setSaid(`${item.name} is out of the cart`);
    // The row goes, and its button with it.
    document.getElementById(id)?.focus();
  };
  const sum = (label: string, value: number | string, key?: string) => (
    <div key={key} className="flex items-baseline justify-between gap-4 text-(--btn-muted)">
      <dt>{label}</dt>
      <dd className={cn("text-end", typeof value === "number" && value !== 0 && "tabular-nums")}>
        {value === 0 ? say.free : typeof value === "number" ? pay(value) : value}
      </dd>
    </div>
  );
  return (
    <section
      aria-label={title}
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <header className="flex items-baseline justify-between gap-4 px-4 pt-3.5 pb-3">
        <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{title}</h3>
        {count > 0 && <span className={cn("text-(--btn-muted)", fact)}>{count}</span>}
      </header>
      {parts?.head?.(subtotal)}
      <ul
        ref={list}
        id={id}
        role="list"
        tabIndex={-1}
        aria-label={title}
        className="relative m-0 list-none p-0 outline-none"
      >
        {kept.map((item) => (
          <li
            key={item.id}
            data-flow={item.id}
            className="flex gap-3 border-t border-(--btn-line) bg-(--btn-panel) px-4 py-3"
          >
            <Thumb src={item.picture} className="size-14" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {item.href ? (
                    <a
                      href={item.href}
                      className={cn(
                        "block truncate rounded-[2px] font-medium text-inherit no-underline underline-offset-3 hover:underline",
                        line,
                      )}
                    >
                      {item.name}
                    </a>
                  ) : (
                    <span className="block truncate font-medium">{item.name}</span>
                  )}
                  {item.detail && (
                    <span className="block truncate text-[0.8125rem] text-(--btn-muted)">{item.detail}</span>
                  )}
                </div>
                <div className="shrink-0 text-end leading-snug">
                  <span className="block font-medium tabular-nums">{pay(item.price * item.quantity)}</span>
                  {item.quantity > 1 && (
                    <span className="block text-[0.8125rem] text-(--btn-muted) tabular-nums">
                      {pay(item.price)} {say.each}
                    </span>
                  )}
                </div>
              </div>
              {readOnly ? (
                <span className="text-[0.8125rem] text-(--btn-muted)">
                  {say.quantity}: <span className="tabular-nums">{item.quantity}</span>
                </span>
              ) : (
                <div className="flex items-center gap-1">
                  <Input
                    {...looks}
                    type="number"
                    stepper
                    size="small"
                    aria-label={`${say.quantity}: ${item.name}`}
                    min={1}
                    max={item.max}
                    value={item.quantity}
                    onValueChange={(text) => {
                      const next = Math.min(item.max ?? Infinity, Math.floor(Number(text)));
                      // While the field is empty, the last number stays.
                      if (next >= 1 && next !== item.quantity)
                        setKept(kept.map((each) => (each.id === item.id ? { ...each, quantity: next } : each)));
                    }}
                    className="me-auto w-26"
                  />
                  {parts?.beside?.(item, () => take(item))}
                  <Button
                    {...looks}
                    size="small"
                    variant="quiet"
                    icon={<TrashIcon />}
                    aria-label={`${say.remove} ${item.name}`}
                    onClick={() => take(item)}
                  />
                </div>
              )}
            </div>
          </li>
        ))}
        {kept.length === 0 && (
          <li className="border-t border-(--btn-line) px-4 py-10 text-center text-(--btn-muted)">{empty}</li>
        )}
      </ul>
      {parts?.under?.((item) => {
        setKept([...kept.filter((each) => each.id !== item.id), item]);
        setSaid(`${item.name} is in the cart again`);
      })}
      {kept.length > 0 && (
        <div className="grid gap-4 border-t border-(--btn-line) p-4">
          {promo}
          <dl className="m-0 grid gap-1.5">
            {sum(say.subtotal, subtotal)}
            {rows.map(({ label, value }) => sum(label, value, label))}
            <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-(--btn-line) pt-3 text-[0.9375rem] font-semibold">
              <dt>{say.total}</dt>
              <dd className="tabular-nums">{pay(total)}</dd>
            </div>
          </dl>
          {action}
        </div>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
