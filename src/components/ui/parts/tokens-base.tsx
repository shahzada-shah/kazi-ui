"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { hue, fact, lineInside } from "./button-parts";
import { dress, panel } from "./dress";
import { smallMoney } from "./short-count";
import { ToggleGroupBase } from "./toggle-group-base";

export type TokenUse = {
  /** The step it was used in. */
  step: string;
  /** The model that used it. */
  model?: string;
  /** Tokens that were read. */
  input: number;
  /** Tokens that were written. */
  output: number;
  /** Tokens that were read before, and cost less. They are not part of the input. */
  cached?: number;
};
/** What a million tokens cost, in dollars. */
export type TokenPrice = { input: number; output: number; cached?: number };

export type TokensBaseProps = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** What stands over it. */
    title?: ReactNode;
    /** What was used, step by step. */
    uses?: readonly TokenUse[];
    /** What a million tokens of each model cost, by its name. Without them, there is no cost. */
    prices?: Readonly<Record<string, TokenPrice>>;
    /** Puts the rows together by step or by model at the start. */
    defaultGroup?: "step" | "model";
  };

export const costOf = ({ input, output, cached = 0 }: Omit<TokenUse, "step" | "model">, price?: TokenPrice) =>
  price ? (input * price.input + output * price.output + cached * (price.cached ?? price.input)) / 1e6 : undefined;
const kinds = [
  ["input", "Input"],
  ["output", "Output"],
  ["cached", "Cached"],
] as const;
const number = (count: number) => count.toLocaleString("en-US");

export function TokensBase({
  title = "Tokens",
  uses = [],
  prices,
  defaultGroup = "step",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  under,
  ...props
}: TokensBaseProps & {
  /** Stands under the total. */
  head?: (cost: number, tokens: number) => ReactNode;
  /** Stands under the table. */
  under?: ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const [group, setGroup] = useState(defaultGroup);
  const byModel = group === "model";
  const names = [...new Set(uses.map(({ step, model }) => (byModel ? (model ?? "Other") : step)))];
  const sum = (list: readonly TokenUse[]) => ({
    input: list.reduce((all, { input }) => all + input, 0),
    output: list.reduce((all, { output }) => all + output, 0),
    cached: list.reduce((all, { cached = 0 }) => all + cached, 0),
  });
  const cost = (list: readonly TokenUse[]) =>
    list.reduce((all, use) => all + (costOf(use, prices?.[use.model ?? ""]) ?? 0), 0);
  const total = sum(uses);
  const tokens = total.input + total.output + total.cached;
  const paid = cost(uses);
  const models = new Set(uses.map(({ model }) => model).filter(Boolean)).size;
  return (
    <section
      aria-label={typeof title === "string" ? title : "Tokens"}
      {...props}
      {...dress({ ...looks, className, style }, panel, "w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <div className="grid gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h3 className="text-[0.8125rem] text-(--btn-muted)">{title}</h3>
            <p className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-mono text-xl tracking-[-0.03em] tabular-nums">{number(tokens)}</span>
              {prices && <span className={cn("text-(--btn-muted)", fact)}>about {smallMoney(paid)}</span>}
            </p>
          </div>
          {models > 0 && (
            <ToggleGroupBase
              {...looks}
              size="small"
              label="Rows"
              items={[
                { value: "step", label: "By step" },
                { value: "model", label: "By model" },
              ]}
              value={group}
              onValueChange={(next) => next && setGroup(next as "step" | "model")}
            />
          )}
        </div>
        <div className="grid gap-2">
          <span aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-(--btn-on-soft)">
            {tokens > 0 &&
              kinds.map(
                ([kind], index) =>
                  total[kind] > 0 && (
                    <span
                      key={kind}
                      className="h-full min-w-1 bg-(--btn-live)"
                      style={{ flexGrow: total[kind], flexBasis: 0, background: hue(index) }}
                    />
                  ),
              )}
          </span>
          <ul ref={onScreen} className="kazi-list m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[0.8125rem]">
            {kinds.map(([kind, name], index) => (
              <li key={kind} className="flex items-center gap-2">
                <span aria-hidden className="size-2 rounded-full bg-(--btn-live)" style={{ background: hue(index) }} />
                <span className="text-(--btn-muted)">{name}</span>
                <span className={fact}>{number(total[kind])}</span>
              </li>
            ))}
          </ul>
        </div>
        {head?.(paid, tokens)}
      </div>
      <div
        role="region"
        aria-label={byModel ? "By model" : "By step"}
        tabIndex={0}
        className={cn(
          "overflow-x-auto border-t border-(--btn-line) [contain:inline-size] [scrollbar-width:thin]",
          lineInside,
        )}
      >
        <table className="w-full border-collapse text-[0.8125rem]">
          <thead>
            <tr className="text-(--btn-muted)">
              <th scope="col" className="py-2.5 ps-5 pe-3 text-start font-normal">
                {byModel ? "Model" : "Step"}
              </th>
              {kinds.map(([kind, name]) => (
                <th key={kind} scope="col" className="px-3 py-2.5 text-end font-normal">
                  {name}
                </th>
              ))}
              {prices && (
                <th scope="col" className="py-2.5 ps-3 text-end font-normal">
                  Cost
                </th>
              )}
              <td className="w-5" />
            </tr>
          </thead>
          <tbody>
            {names.map((name) => {
              const list = uses.filter(({ step, model }) => (byModel ? (model ?? "Other") : step) === name);
              const each = sum(list);
              const known = list.some(({ model }) => prices?.[model ?? ""]);
              return (
                <tr key={name} className="border-t border-(--btn-line)">
                  <th scope="row" className="py-2.5 ps-5 pe-3 text-start font-normal whitespace-nowrap">
                    {name}
                    {!byModel && models > 1 && (
                      <span className="ms-2 text-(--btn-muted)">
                        {[...new Set(list.map(({ model }) => model))].join(", ")}
                      </span>
                    )}
                  </th>
                  {kinds.map(([kind]) => (
                    <td
                      key={kind}
                      className={cn("px-3 py-2.5 text-end", each[kind] === 0 && "text-(--btn-muted)", fact)}
                    >
                      {number(each[kind])}
                    </td>
                  ))}
                  {prices && (
                    <td className={cn("py-2.5 ps-3 text-end", fact)}>{known ? smallMoney(cost(list)) : "–"}</td>
                  )}
                  <td />
                </tr>
              );
            })}
            {uses.length === 0 && (
              <tr className="border-t border-(--btn-line)">
                <td colSpan={6} className="px-5 py-8 text-center text-(--btn-muted)">
                  Nothing was used yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {under}
    </section>
  );
}
