"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { ToggleGroupBase } from "./toggle-group-base";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";
import { CheckIcon } from "./signs";

export type ComparePlan = {
  id: string;
  name: string;
  /** What it costs, as you write it. With two, a switch picks between them. */
  price?: ReactNode | { monthly: ReactNode; yearly: ReactNode };
  /** What the price is for, such as `a month`. */
  per?: ReactNode | { monthly: ReactNode; yearly: ReactNode };
  /** A short line under the name. */
  hint?: ReactNode;
  /** A word beside the name, such as `Most picked`. */
  mark?: ReactNode;
  /** What to press. */
  action?: ReactNode;
};
export type PlanValue = boolean | string | number | undefined;
export type PlanRow = {
  label: string;
  hint?: ReactNode;
  /** What each plan has: yes, no, or a few words, by the id of the plan. */
  values: Readonly<Record<string, PlanValue>>;
};
export type PlanGroup = { label?: string; rows: readonly PlanRow[] };

export type PlanBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** What people can choose from. */
    plans?: readonly ComparePlan[];
    /** What they have, sorted into groups. */
    groups?: readonly PlanGroup[];
    /** Pay by the month or by the year, when you keep it yourself. */
    billing?: "monthly" | "yearly";
    /** What it is at the start. */
    defaultBilling?: "monthly" | "yearly";
    /** Runs when it changes. */
    onBillingChange?: (billing: "monthly" | "yearly") => void;
    /** What the table is about, for screen readers. */
    label?: string;
    /** The words it uses. */
    labels?: Partial<typeof words>;
  };

const words = {
  monthly: "Monthly",
  yearly: "Yearly",
  billing: "Pay",
  included: "Included",
  missing: "Not included",
  plan: "Plan",
  feature: "Feature",
};
type Both = { monthly: ReactNode; yearly: ReactNode };
const both = (price: ComparePlan["price"]): price is Both =>
  typeof price === "object" && price !== null && "monthly" in price;

export function PlanBase({
  plans = [],
  groups = [],
  billing,
  defaultBilling = "monthly",
  onBillingChange,
  label = "Compare plans",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  tools,
  sticky,
  keep,
  ...props
}: PlanBaseProps & {
  /** Stands beside the switch. */
  tools?: ReactNode;
  /** Keeps the names of the plans in view, this far from the top. */
  sticky?: string;
  /** Picks the rows that show. */
  keep?: (row: PlanRow) => boolean;
}) {
  const say = { ...words, ...labels };
  const base = useId();
  const looks = { accent, theme, motion, corners };
  const [pay, setPay] = useKept(billing, defaultBilling, onBillingChange);
  const [one, setOne] = useState(plans[0]?.id);
  const alone = plans.some(({ id }) => id === one) ? one : plans[0]?.id;
  const read = (value: ComparePlan["price"]) => (both(value) ? value[pay] : value);
  const shown = groups
    .map((group) => ({ ...group, rows: keep ? group.rows.filter(keep) : group.rows }))
    .filter(({ rows }) => rows.length > 0);
  // Where there is no room, one plan shows at a time. The others are out of the table for everyone.
  const few = plans.length < 3;
  const place = (id: string) => (id === alone ? "" : few ? "hidden @md:table-cell" : "hidden @2xl:table-cell");
  const cell = (value: PlanValue) =>
    value === true ? (
      <span className="inline-grid place-items-center">
        <CheckIcon size="1.125rem" aria-hidden />
        <span className="sr-only">{say.included}</span>
      </span>
    ) : value === false || value === undefined ? (
      <span className="text-(--btn-muted)">
        <span aria-hidden>–</span>
        <span className="sr-only">{say.missing}</span>
      </span>
    ) : (
      <span className={typeof value === "number" ? fact : undefined}>
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </span>
    );
  return (
    <div {...props} {...dress({ ...looks, className, style }, "@container grid w-full min-w-0 gap-4 text-start")}>
      {(plans.some(({ price }) => both(price)) || tools) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {plans.some(({ price }) => both(price)) && (
            <ToggleGroupBase
              {...looks}
              size="small"
              label={say.billing}
              items={[
                { value: "monthly", label: say.monthly },
                { value: "yearly", label: say.yearly },
              ]}
              value={pay}
              onValueChange={(next) => next && setPay(next as "monthly" | "yearly")}
            />
          )}
          {tools}
        </div>
      )}
      <ToggleGroupBase
        {...looks}
        className={few ? "@md:hidden" : "@2xl:hidden"}
        size="small"
        stretch
        label={say.plan}
        items={plans.map(({ id, name }) => ({ value: id, label: name }))}
        value={alone ?? null}
        onValueChange={(next) => next && setOne(next)}
      />
      <div className={cn(panel, sticky ? "overflow-visible" : "overflow-clip")}>
        <table aria-label={label} className="w-full table-fixed border-collapse text-sm">
          <thead
            className={cn(
              sticky !== undefined &&
                "sticky z-1 [&_th]:bg-(--btn-panel) [&_th:last-child]:rounded-se-[min(1rem,var(--btn-corner))]",
            )}
            style={{ top: sticky }}
          >
            <tr className="align-top">
              <th
                scope="col"
                className={cn(
                  "w-[45%] rounded-ss-[min(1rem,var(--btn-corner))] p-5",
                  few ? "@md:w-[34%]" : "@2xl:w-[28%]",
                )}
              >
                <span className="sr-only">{say.feature}</span>
              </th>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  id={`${base}-${plan.id}`}
                  className={cn("p-5 text-start font-normal", place(plan.id))}
                >
                  <span className="grid justify-items-start gap-3">
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                      {plan.name}
                      {plan.mark && (
                        <span className="rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-on-soft) px-1.5 py-0.5 text-[0.75rem] font-normal">
                          {plan.mark}
                        </span>
                      )}
                    </span>
                    {plan.price !== undefined && (
                      <span className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="font-mono text-xl tracking-[-0.03em] tabular-nums">{read(plan.price)}</span>
                        {plan.per !== undefined && (
                          <span className="text-[0.8125rem] whitespace-nowrap text-(--btn-muted)">
                            {read(plan.per)}
                          </span>
                        )}
                      </span>
                    )}
                    {plan.hint && (
                      <span className="text-[0.8125rem] leading-normal text-pretty text-(--btn-muted)">
                        {plan.hint}
                      </span>
                    )}
                    {plan.action}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {shown.map(({ label: title, rows }, index) => (
            <tbody key={index}>
              {title && (
                <tr className="border-t border-(--btn-line) bg-(--btn-soft)">
                  <th
                    scope="rowgroup"
                    colSpan={plans.length + 1}
                    className="px-5 py-2 text-start text-[0.8125rem] font-medium"
                  >
                    {title}
                  </th>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-(--btn-line) align-top">
                  <th scope="row" className="px-5 py-3 text-start font-normal">
                    {row.label}
                    {row.hint && <span className="mt-0.5 block text-[0.8125rem] text-(--btn-muted)">{row.hint}</span>}
                  </th>
                  {plans.map(({ id }) => (
                    <td key={id} className={cn("px-5 py-3", place(id))}>
                      {cell(row.values[id])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
          {shown.length === 0 && groups.length > 0 && (
            <tbody>
              <tr className="border-t border-(--btn-line)">
                <td colSpan={plans.length + 1} className="px-5 py-6 text-center text-(--btn-muted)">
                  These plans have all of it in common
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
