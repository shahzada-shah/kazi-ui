"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { PlusIcon, TrashIcon } from "./signs";

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "other";
export type SavedCard = {
  id: string;
  brand?: CardBrand;
  /** The last four digits. Never keep more than that. */
  last4: string;
  /** Such as `"2027-04"`. */
  expires: string;
  /** Whose card it is, or what people call it. */
  name?: string;
};
/** What was typed. Give it to your payment company, and do not keep it. */
export type CardDetails = {
  number: string;
  expires: string;
  code: string;
  name: string;
  brand: CardBrand;
  address?: Record<string, string>;
};
export type CardsBaseProps = SettingCardProps & {
  /** The cards that were saved, when you keep them yourself. */
  cards?: readonly SavedCard[];
  /** The cards at the start. */
  defaultCards?: readonly SavedCard[];
  /** The one that is used unless people say otherwise. */
  main?: string;
  /** The one that is used at the start. */
  defaultMain?: string;
  /** Runs when another one is to be used. */
  onMainChange?: (id: string) => void;
  /** Runs when one is taken away. When it gives a promise, the row waits for it. */
  onRemove?: (id: string) => unknown;
  /** Runs with a new card. Send it to your payment company and give back what to show. Without it, none can be added. */
  onAdd?: (card: CardDetails) => SavedCard | void | Promise<SavedCard | void>;
  /** Lets the browser fill in what people saved. */
  autofill?: boolean;
  /** What it says without a card. */
  empty?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  add: "Add a card",
  save: "Save card",
  cancel: "Cancel",
  main: "Default",
  makeMain: "Make default",
  remove: "Remove",
  number: "Card number",
  expires: "Expires",
  code: "Security code",
  name: "Name on the card",
  failed: "The card was not saved. Try again.",
};
const NONE: readonly SavedCard[] = [];
const names: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  other: "Card",
};
/* How each one begins. */
const begins: [CardBrand, RegExp][] = [
  ["visa", /^4/],
  ["mastercard", /^(5[1-5]|2[2-7])/],
  ["amex", /^3[47]/],
  ["discover", /^6(011|4[4-9]|5)/],
];
export const brandOf = (number: string) => begins.find(([, start]) => start.test(number))?.[0] ?? "other";
const digitsOf = (text: string) => text.replace(/\D/g, "");
const spaced = (number: string) =>
  (brandOf(number) === "amex"
    ? number.replace(/^(.{4})(.{0,6})(.*)$/, "$1 $2 $3")
    : number.replace(/(.{4})/g, "$1 ")
  ).trim();
/** The last digit is worked out from the others, so most typing mistakes show. */
export function isCardNumber(number: string) {
  if (number.length < 13 || number.length > 19) return false;
  const sum = [...number].reverse().reduce((total, digit, index) => {
    const twice = Number(digit) * (index % 2 ? 2 : 1);
    return total + (twice > 9 ? twice - 9 : twice);
  }, 0);
  return sum % 10 === 0;
}

/** A small card with the sign of its company, in one color. */
export const CardSign = ({ brand = "other" }: { brand?: CardBrand }) => (
  <svg role="img" aria-label={names[brand]} viewBox="0 0 36 24" className="h-6 w-9 shrink-0 text-(--btn-tone)">
    <rect x="0.5" y="0.5" width="35" height="23" rx="4" fill="var(--btn-panel)" stroke="var(--btn-line)" />
    {brand === "mastercard" ? (
      <>
        <circle cx="14.8" cy="12" r="5.5" fill="currentColor" opacity="0.9" />
        <circle cx="21.2" cy="12" r="5.5" fill="currentColor" opacity="0.45" />
      </>
    ) : brand === "other" ? (
      <>
        <path d="M1 7.5h34v3.5H1z" fill="currentColor" opacity="0.7" />
        <path d="M5 16.5h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      </>
    ) : (
      <text
        x="18"
        y="15.2"
        textAnchor="middle"
        fill="currentColor"
        fontSize={brand === "discover" ? 5.6 : 8.6}
        fontWeight="700"
        fontStyle={brand === "visa" ? "italic" : undefined}
        letterSpacing={brand === "visa" ? 0.2 : -0.1}
        fontFamily="inherit"
      >
        {brand === "visa" ? "VISA" : brand === "amex" ? "AMEX" : "DISCOVER"}
      </text>
    )}
  </svg>
);

export type CardsParts = {
  /** Beside the date of a card. */
  mark?: (card: SavedCard) => ReactNode;
  /** More fields for a new card. */
  fields?: ReactNode;
  /** What was put in them, or nothing when something is missing. */
  extra?: () => Record<string, string> | undefined | null;
  /** Empties them. */
  clear?: () => void;
};
export function CardsBase({
  cards,
  defaultCards = NONE,
  main,
  defaultMain,
  onMainChange,
  onRemove,
  onAdd,
  autofill,
  empty = "No card yet",
  labels,
  title = "Payment methods",
  accent,
  theme,
  motion,
  corners,
  parts,
  ...props
}: CardsBaseProps & { parts?: CardsParts }) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const form = useRef<HTMLFormElement>(null);
  const [added, setAdded] = useState<readonly SavedCard[]>([]);
  const [gone, setGone] = useState<readonly string[]>([]);
  const kept = cards ?? [...defaultCards, ...added].filter(({ id }) => !gone.includes(id));
  const [first, setFirst] = useKept(main, defaultMain ?? defaultCards[0]?.id ?? "", onMainChange);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ number: "", expires: "", code: "", name: "" });
  const [wrong, setWrong] = useState<Partial<Record<keyof typeof draft, string>>>({});
  const [said, setSaid] = useState("");
  const { busy, failed, ask, clear } = useAsk();
  const set = (key: keyof typeof draft, value: string) => {
    setDraft({ ...draft, [key]: value });
    setWrong({ ...wrong, [key]: undefined });
    if (failed) clear();
  };
  const close = () => {
    // What was typed does not stay on the page.
    setDraft({ number: "", expires: "", code: "", name: "" });
    setWrong({});
    parts?.clear?.();
    clear();
    setOpen(false);
  };
  const brand = brandOf(draft.number);
  const save = (event: FormEvent) => {
    event.preventDefault();
    const [month, year] = [Number(draft.expires.slice(0, 2)), 2000 + Number(draft.expires.slice(2))];
    const over = draft.expires.length < 4 || month < 1 || month > 12;
    const now = new Date();
    const problems = {
      number: isCardNumber(draft.number) ? undefined : "This number is not complete, or has a mistake in it.",
      expires: over
        ? "Month and year, such as 04 / 29."
        : new Date(year, month) <= now
          ? "This card is no longer valid."
          : undefined,
      code:
        draft.code.length === (brand === "amex" ? 4 : 3)
          ? undefined
          : brand === "amex"
            ? "Four digits, on the front."
            : "Three digits, on the back.",
      name: draft.name.trim() ? undefined : "As it is written on the card.",
    };
    setWrong(problems);
    const bad = Object.entries(problems).find(([, problem]) => problem)?.[0];
    const address = parts?.extra?.();
    if (bad) return form.current?.querySelector<HTMLInputElement>(`[name="card-${bad}"]`)?.focus();
    if (address === null) return;
    void ask(
      () =>
        onAdd?.({
          ...draft,
          name: draft.name.trim(),
          expires: `${year}-${String(month).padStart(2, "0")}`,
          brand,
          ...(address ? { address } : {}),
        }),
      (card) => {
        if (card) {
          setAdded([...added, card]);
          setSaid(`${names[card.brand ?? "other"]} ending in ${card.last4} is saved`);
        }
        close();
      },
    );
  };
  return (
    <SettingCard
      {...looks}
      {...props}
      title={title}
      name="Payment methods"
      said={said}
      end={
        onAdd &&
        !open && (
          <Button
            {...looks}
            size="small"
            variant="soft"
            icon={<PlusIcon />}
            aria-expanded={open}
            onClick={() => {
              setOpen(true);
              requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
            }}
          >
            {say.add}
          </Button>
        )
      }
    >
      {onAdd && (
        <Reveal open={open} still={still}>
          <form
            ref={form}
            noValidate
            aria-label={say.add}
            onSubmit={save}
            className="grid grid-cols-2 gap-x-3 gap-y-4 border-t border-(--btn-line) px-(--in) py-4"
          >
            <div className="col-span-full">
              <Input
                {...looks}
                label={say.number}
                name="card-number"
                inputMode="numeric"
                autoComplete={autofill ? "cc-number" : undefined}
                placeholder="1234 1234 1234 1234"
                value={spaced(draft.number)}
                error={wrong.number}
                onValueChange={(text) =>
                  set("number", digitsOf(text).slice(0, brandOf(digitsOf(text)) === "amex" ? 15 : 19))
                }
                end={<CardSign brand={brand} />}
                className="[&_input]:font-mono [&_input]:tracking-tight"
              />
            </div>
            <Input
              {...looks}
              label={say.expires}
              name="card-expires"
              inputMode="numeric"
              autoComplete={autofill ? "cc-exp" : undefined}
              placeholder="MM / YY"
              value={
                draft.expires.length > 2 ? `${draft.expires.slice(0, 2)} / ${draft.expires.slice(2)}` : draft.expires
              }
              error={wrong.expires}
              onValueChange={(text) => {
                const digits = digitsOf(text);
                // From the browser it can come with the whole year, and 5 can only be May.
                set(
                  "expires",
                  digits.length > 4
                    ? digits.slice(0, 2) + digits.slice(-2)
                    : /^[2-9]$/.test(digits)
                      ? `0${digits}`
                      : digits,
                );
              }}
              className="[&_input]:font-mono [&_input]:tracking-tight"
            />
            <Input
              {...looks}
              label={say.code}
              name="card-code"
              inputMode="numeric"
              autoComplete={autofill ? "cc-csc" : undefined}
              placeholder={brand === "amex" ? "1234" : "123"}
              value={draft.code}
              error={wrong.code}
              onValueChange={(text) => set("code", digitsOf(text).slice(0, brand === "amex" ? 4 : 3))}
              className="[&_input]:font-mono [&_input]:tracking-tight"
            />
            <div className="col-span-full">
              <Input
                {...looks}
                label={say.name}
                name="card-name"
                autoComplete={autofill ? "cc-name" : undefined}
                value={draft.name}
                error={wrong.name}
                onValueChange={(text) => set("name", text)}
              />
            </div>
            {parts?.fields && <div className="col-span-full">{parts.fields}</div>}
            <div className="col-span-full flex flex-wrap items-center justify-end gap-2">
              {failed && (
                <p role="alert" className="me-auto text-(--btn-red)">
                  {say.failed}
                </p>
              )}
              <Button {...looks} size="small" variant="quiet" onClick={close}>
                {say.cancel}
              </Button>
              <Button {...looks} size="small" type="submit" busy={busy}>
                {say.save}
              </Button>
            </div>
          </form>
        </Reveal>
      )}
      {kept.length === 0 && !open && <Nothing>{empty}</Nothing>}
      {kept.length > 0 && (
        <ul ref={onScreen} role="list" className="kazi-list @container m-0 list-none p-0">
          {kept.map((card) => {
            const [year, month] = card.expires.split("-");
            const call = `${names[card.brand ?? "other"]} ending in ${card.last4}`;
            return (
              <li
                key={card.id}
                className={cn(settingRow, "flex flex-wrap items-center gap-x-3 gap-y-1 @sm:flex-nowrap")}
              >
                <CardSign brand={card.brand} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-[0.93em] tracking-tight">
                      <span className="sr-only">ending in </span>
                      <span aria-hidden>•••• </span>
                      {card.last4}
                    </span>
                    {card.id === first && (
                      <Badge {...looks} size="small">
                        {say.main}
                      </Badge>
                    )}
                    {parts?.mark?.(card)}
                  </p>
                  <p className="truncate text-[0.8125rem] text-(--btn-muted)">
                    <span className="tabular-nums">
                      {say.expires} {month}/{year?.slice(2)}
                    </span>
                    {card.name && `, ${card.name}`}
                  </p>
                </div>
                {card.id !== first && (
                  <span className="order-last basis-full ps-9 @sm:order-none @sm:basis-auto @sm:ps-0">
                    <Button
                      {...looks}
                      size="small"
                      variant="quiet"
                      aria-label={`${say.makeMain}: ${call}`}
                      onClick={() => {
                        setFirst(card.id);
                        setSaid(`${call} is the default now`);
                      }}
                    >
                      {say.makeMain}
                    </Button>
                  </span>
                )}
                {onRemove && (
                  <ConfirmPopover
                    {...looks}
                    danger
                    title={`Remove ${call}?`}
                    confirmLabel={say.remove}
                    onConfirm={async () => {
                      await onRemove(card.id);
                      setGone([...gone, card.id]);
                      setSaid(`${call} is removed`);
                    }}
                  >
                    <Button
                      {...looks}
                      size="small"
                      variant="quiet"
                      icon={<TrashIcon />}
                      aria-label={`${say.remove} ${call}`}
                    />
                  </ConfirmPopover>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SettingCard>
  );
}
