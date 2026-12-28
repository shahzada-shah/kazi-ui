"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Timestamp } from "../timestamp";
import { fact, lineInside, useStill } from "./button-parts";
import { Thumb } from "./cart-base";
import { money } from "./money";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, type SettingCardProps } from "./setting-parts";
import { ChevronDownIcon } from "./signs";

export type OrderState = "open" | "sent" | "delivered" | "returned" | "canceled";
export type OrderItem = {
  name: string;
  detail?: string;
  picture?: string;
  quantity: number;
  /** What one of them cost. */ price: number;
};
export type Order = {
  /** Its number, as people know it. */
  id: string;
  date: Date | string | number;
  state: OrderState;
  /** What was paid in all. */
  total: number;
  items: readonly OrderItem[];
  /** A line more, such as when it comes. */
  note?: ReactNode;
};
export type OrdersBaseProps = SettingCardProps & {
  /** The orders, with the last one first. */
  orders?: readonly Order[];
  /** The orders that are open at the start, by their number. */
  defaultOpen?: readonly string[];
  /** What the prices are in, such as `EUR`. */
  currency?: string;
  /** How dates and numbers are written, such as `de-DE`. */
  locale?: string;
  /** The words for how an order stands. */
  labels?: Partial<Record<OrderState, string>>;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NONE: readonly Order[] = [];
export const orderWords: Record<OrderState, string> = {
  open: "Being packed",
  sent: "On its way",
  delivered: "Delivered",
  returned: "Sent back",
  canceled: "Canceled",
};

export function OrdersBase({
  title = "Orders",
  orders = NONE,
  defaultOpen = [],
  currency = "USD",
  locale = "en-US",
  labels,
  empty = "Nothing ordered yet",
  over,
  none,
  foot,
  ...props
}: OrdersBaseProps & {
  over?: ReactNode;
  none?: ReactNode;
  /** Under the things of an order. */
  foot?: (order: Order) => ReactNode;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [open, setOpen] = useState<readonly string[]>(defaultOpen);
  const say = { ...orderWords, ...labels };
  const pay = (value: number) => money(value, currency, locale, true);
  return (
    <SettingCard {...props} title={title} name="Orders">
      {over}
      <ul ref={onScreen} role="list" className="kazi-list @container m-0 list-none p-0">
        {orders.map((order, index) => {
          const shows = open.includes(order.id);
          const count = order.items.reduce((sum, { quantity }) => sum + quantity, 0);
          return (
            <li key={order.id} className="border-t border-(--btn-line)">
              <h4 className="font-normal">
                <button
                  type="button"
                  aria-expanded={shows}
                  aria-controls={`${id}-${index}`}
                  onClick={() => setOpen(shows ? open.filter((each) => each !== order.id) : [...open, order.id])}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-1 px-(--in) py-3.5 text-start transition-colors duration-150 hover:bg-(--btn-soft) @lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(5.5rem,auto)_auto]",
                    lineInside,
                  )}
                >
                  <span className={cn("truncate text-[0.8125rem] font-medium", fact)}>{order.id}</span>
                  <Timestamp
                    {...looks}
                    note={false}
                    value={order.date}
                    format="absolute"
                    detail="date"
                    locale={locale}
                    className="col-start-1 row-start-2 text-[0.8125rem] text-(--btn-muted) @lg:col-start-auto @lg:row-start-auto"
                  />
                  <span className="col-span-2 col-start-2 row-start-2 flex justify-end @lg:col-span-1 @lg:col-start-auto @lg:row-start-auto @lg:justify-start">
                    <Badge
                      {...looks}
                      size="small"
                      variant={order.state === "canceled" || order.state === "returned" ? "outline" : "soft"}
                      tone={order.state === "delivered" ? "success" : "neutral"}
                    >
                      {say[order.state]}
                    </Badge>
                  </span>
                  <span className="col-start-2 row-start-1 text-end font-medium tabular-nums @lg:col-start-auto @lg:row-start-auto">
                    {pay(order.total)}
                  </span>
                  <ChevronDownIcon
                    aria-hidden
                    className={cn(
                      "size-4 text-(--btn-muted)",
                      !still && "transition-[rotate] duration-200",
                      shows && "rotate-180",
                    )}
                  />
                </button>
              </h4>
              <Reveal id={`${id}-${index}`} open={shows} still={still}>
                <div className="grid gap-3 px-(--in) pt-1 pb-4">
                  {order.note && <p className="text-[0.8125rem] text-pretty text-(--btn-muted)">{order.note}</p>}
                  <ul
                    ref={onScreen}
                    role="list"
                    aria-label={`${count} in ${order.id}`}
                    className="kazi-list m-0 grid list-none gap-3 p-0"
                  >
                    {order.items.map((item, place) => (
                      <li key={place} className="flex min-w-0 items-center gap-3">
                        <Thumb src={item.picture} className="size-10" />
                        <span className="grid min-w-0 flex-1 leading-snug">
                          <span className="truncate">{item.name}</span>
                          {item.detail && (
                            <span className="truncate text-[0.8125rem] text-(--btn-muted)">{item.detail}</span>
                          )}
                        </span>
                        <span className="shrink-0 text-end tabular-nums">
                          {item.quantity > 1 && <span className="me-2 text-(--btn-muted)">{item.quantity} ×</span>}
                          {pay(item.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {foot?.(order)}
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
      {orders.length === 0 && <Nothing>{none ?? empty}</Nothing>}
    </SettingCard>
  );
}
