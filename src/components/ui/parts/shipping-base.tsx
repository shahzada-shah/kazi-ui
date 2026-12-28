"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Dropdown } from "../dropdown";
import { Input } from "../input";
import { useStill } from "./button-parts";
import { money } from "./money";
import { Reveal } from "./reveal";
import { SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";

export type ShippingDestination = { country: string; postcode: string };
export type ShippingOption = {
  id: string;
  /** What it is called, such as `Standard`. */
  name: string;
  price: number;
  /** When it comes, such as `July 3 to 6`. */
  arrives: string;
};
export type ShippingBaseProps<Option extends ShippingOption = ShippingOption> = Omit<
  SettingCardProps,
  "defaultValue"
> & {
  /** Lets the browser fill in what people saved. */
  autofill?: boolean;
  /** The countries you send to. */
  countries?: readonly { value: string; label: string }[];
  /** Finds what there is for a place. With a promise it waits, and says when that failed. */
  onEstimate?: (to: ShippingDestination) => readonly Option[] | Promise<readonly Option[]>;
  /** What is filled in at the start. */
  defaultDestination?: Partial<ShippingDestination>;
  /** What is found at the start. */
  defaultOptions?: readonly Option[];
  /** Runs when an option is chosen, and with nothing when the place changes. */
  onValueChange?: (option: Option | null) => void;
  /** Leaves out the postal code. */
  hidePostcode?: boolean;
  /** What the prices are in, such as `EUR`. */
  currency?: string;
  /** How numbers are written, such as `de-DE`. */
  locale?: string;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  country: "Country",
  postcode: "Postal code",
  option: "Delivery",
  show: "Show costs",
  choose: "Choose a country",
  free: "Free",
  none: "We do not send there yet.",
  failed: "That did not work. Try again.",
  missing: "Choose a country first.",
  code: "Write the postal code too.",
};
const NONE: readonly never[] = [];

export function ShippingBase<Option extends ShippingOption>({
  title = "Delivery costs",
  countries = NONE,
  onEstimate,
  defaultDestination,
  defaultOptions,
  onValueChange,
  hidePostcode = false,
  autofill,
  currency = "USD",
  locale = "en-US",
  labels,
  choose,
  ...props
}: ShippingBaseProps<Option> & {
  /** Takes the place of the list to choose from. */
  choose?: (
    options: readonly Option[],
    picked: string,
    set: (id: string) => void,
    pay: (price: number) => string,
  ) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [to, setTo] = useState<ShippingDestination>({ country: "", postcode: "", ...defaultDestination });
  const [options, setOptions] = useState<readonly Option[] | undefined>(defaultOptions);
  const [picked, setPicked] = useState(defaultOptions?.[0]?.id ?? "");
  const [wrong, setWrong] = useState<"country" | "postcode" | "">("");
  const { busy, failed, ask } = useAsk();
  const pay = (price: number) => (price === 0 ? say.free : money(price, currency, locale, true));
  const where = countries.find(({ value }) => value === to.country)?.label ?? to.country;
  const change = (part: Partial<ShippingDestination>) => {
    setTo({ ...to, ...part });
    setWrong("");
    // What was found was for another place.
    if (options) onValueChange?.(null);
    setOptions(undefined);
  };
  const pick = (id: string, all = options) => {
    setPicked(id);
    onValueChange?.(all?.find((option) => option.id === id) ?? null);
  };
  const send = (event: FormEvent) => {
    event.preventDefault();
    const missing = !to.country ? "country" : !hidePostcode && !to.postcode.trim() ? "postcode" : "";
    setWrong(missing);
    if (missing || busy) return;
    void ask<readonly Option[]>(
      () => onEstimate?.({ ...to, postcode: to.postcode.trim() }) ?? [],
      (found) => {
        setOptions(found);
        pick(found[0]?.id ?? "", found);
      },
    );
  };
  const now = options?.find(({ id }) => id === picked);
  return (
    <SettingCard {...props} title={title} name="Delivery costs">
      <form noValidate onSubmit={send} className={`${settingRow} @container py-4`}>
        <div
          className={cn(
            "grid items-start gap-3",
            hidePostcode ? "@md:grid-cols-[minmax(0,1fr)_auto]" : "@md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_auto]",
          )}
        >
          <Dropdown
            {...looks}
            label={say.country}
            placeholder={say.choose}
            items={[...countries]}
            value={to.country || null}
            onValueChange={(country) => change({ country: country ?? "" })}
            error={wrong === "country" ? say.missing : undefined}
          />
          {!hidePostcode && (
            <Input
              {...looks}
              label={say.postcode}
              autoComplete={autofill ? "postal-code" : undefined}
              value={to.postcode}
              onValueChange={(postcode) => change({ postcode })}
              error={wrong === "postcode" ? say.code : undefined}
            />
          )}
          <Button {...looks} type="submit" variant="soft" busy={busy} className="@md:mt-5.5">
            {say.show}
          </Button>
        </div>
        {failed && (
          <p role="alert" className="pt-3 text-[0.8125rem] text-(--btn-red)">
            {say.failed}
          </p>
        )}
      </form>
      <Reveal open={options !== undefined} still={still}>
        <div className={`${settingRow} grid gap-3 py-4`}>
          {options &&
            options.length > 0 &&
            (choose?.(options, picked, pick, pay) ??
              (options.length > 1 && (
                <Dropdown
                  {...looks}
                  label={say.option}
                  items={options.map(({ id, name }) => ({ value: id, label: name }))}
                  value={picked}
                  onValueChange={(next) => next && pick(next)}
                />
              )))}
          <p role="status" className="leading-relaxed text-pretty">
            {options?.length === 0 && say.none}
            {now && (
              <>
                {now.name} to {where}: <strong className="font-medium tabular-nums">{pay(now.price)}</strong>. It
                arrives <strong className="font-medium">{now.arrives}</strong>.
              </>
            )}
          </p>
        </div>
      </Reveal>
    </SettingCard>
  );
}
