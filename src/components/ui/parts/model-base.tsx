"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { fact, useStill } from "./button-parts";
import type { ButtonSize, ButtonVariant } from "./button-props";
import { dress } from "./dress";
import { useTypeahead } from "./menu-parts";
import { popupShape, usePopup } from "./popup";
import { shortCount } from "./short-count";
import { CheckIcon, ChevronDownIcon } from "./signs";

export type ModelChoice = {
  /** What it stands for. Left out, it is the label. */
  value?: string;
  label: string;
  /** What it is good at, in a few words. */
  hint?: string;
  /** How many tokens it can hold. */
  context?: number;
  /** How quick it is: 1 is slow, 3 is fast. */
  speed?: 1 | 2 | 3;
  /** What it costs: 1 is little, 3 is much. */
  cost?: 1 | 2 | 3;
  /** What it can do, such as `Images`. */
  abilities?: readonly string[];
  disabled?: boolean;
};

export type ModelBaseProps<Model extends ModelChoice = ModelChoice> = Omit<
  ComponentProps<"span">,
  "children" | "defaultValue"
> &
  Look & {
    /** What people can choose from. */
    models?: readonly Model[];
    /** The one that is chosen, when you keep it yourself. */
    value?: string;
    /** The one that is chosen at the start. Left out, it is the first. */
    defaultValue?: string;
    /** Runs when another is chosen. */
    onValueChange?: (value: string) => void;
    /** What is chosen, for screen readers. */
    label?: string;
    /** How the button looks. */
    variant?: ButtonVariant;
    /** How large the button is. */
    size?: ButtonSize;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

export const idOfModel = ({ value, label }: ModelChoice) => value ?? label;
export const paceWords = ["", "Slow", "Medium", "Fast"];
/** What it holds, how quick it is and what it costs, on one line. */
const factsOf = ({ context, speed, cost }: ModelChoice) =>
  [context !== undefined && shortCount(context), speed && paceWords[speed], cost && "$".repeat(cost)].filter(
    Boolean,
  ) as string[];
const spokenFacts = ({ context, speed, cost }: ModelChoice) =>
  [
    context !== undefined && `holds ${shortCount(context)} tokens`,
    speed && `${paceWords[speed].toLowerCase()}`,
    cost && `cost ${cost} of 3`,
  ]
    .filter(Boolean)
    .join(", ");

export function ModelBase<Model extends ModelChoice = ModelChoice>({
  models = [],
  value,
  defaultValue,
  onValueChange,
  label = "Model",
  variant = "outline",
  size = "medium",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  head,
  foot,
  keep,
  sections,
  ...props
}: ModelBaseProps<Model> & {
  /** Stands over the list. */
  head?: ReactNode;
  /** Stands under the list, and knows which one people look at. */
  foot?: (near: Model | undefined, chosen: Model | undefined) => ReactNode;
  /** Picks the ones that show. */
  keep?: (model: Model) => boolean;
  /** The group a model stands in. */
  sections?: (model: Model) => string | undefined;
}) {
  const looks = { accent, theme, motion, corners };
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useKept(value, defaultValue ?? (models[0] ? idOfModel(models[0]) : ""), onValueChange);
  const [open, setOpen] = useState(false);
  const [near, setNear] = useState<string>();
  const still = useStill(motion);
  const type = useTypeahead();
  useFadeAway(panel, open);
  usePopup(anchor, panel, { open, onClose: () => setOpen(false), align: "start", gap: 4 });
  useEffect(() => {
    if (open)
      (
        panel.current?.querySelector<HTMLElement>("[aria-selected=true]") ??
        panel.current?.querySelector<HTMLElement>("[data-item]")
      )?.focus({ preventScroll: true });
  }, [open]);
  const now = models.find((model) => idOfModel(model) === chosen);
  const shown = keep ? models.filter(keep) : models;
  const groups = [...new Set(shown.map((model) => sections?.(model) ?? ""))].map((name) => ({
    name,
    models: shown.filter((model) => (sections?.(model) ?? "") === name),
  }));
  const close = () => {
    setOpen(false);
    anchor.current?.querySelector("button")?.focus({ preventScroll: true });
  };
  const show = () => {
    setNear(chosen);
    setOpen(true);
  };
  const row = (model: Model) => {
    const each = idOfModel(model);
    const on = each === chosen;
    const facts = factsOf(model);
    return (
      <div
        key={each}
        role="option"
        aria-selected={on}
        aria-disabled={model.disabled || undefined}
        aria-label={[model.label, model.hint, spokenFacts(model), model.abilities?.join(", ")]
          .filter(Boolean)
          .join(". ")}
        data-item={each}
        data-name={model.label}
        tabIndex={-1}
        onFocus={() => setNear(each)}
        onPointerMove={() => near !== each && setNear(each)}
        onClick={() => {
          if (model.disabled) return;
          setChosen(each);
          close();
        }}
        className={cn(
          "grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-2 outline-offset-[-2px] hover:bg-(--btn-soft) focus-visible:bg-(--btn-soft) focus-visible:outline focus-visible:outline-(--btn-edge)",
          model.disabled && "cursor-default opacity-50 hover:bg-transparent",
        )}
      >
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{model.label}</span>
          {facts.length > 0 && (
            <span className={cn("text-[0.75rem] text-(--btn-muted)", fact)}>{facts.join(" · ")}</span>
          )}
        </span>
        <CheckIcon aria-hidden size="1rem" className={cn("mt-0.5", !on && "invisible")} />
        {model.hint && (
          <span className="col-span-full text-[0.8125rem] leading-normal text-pretty text-(--btn-muted)">
            {model.hint}
          </span>
        )}
        {model.abilities && model.abilities.length > 0 && (
          <span className="col-span-full mt-1.5 flex flex-wrap gap-1">
            {model.abilities.map((ability) => (
              <span
                key={ability}
                className="rounded-[min(0.375rem,var(--btn-corner))] border border-(--btn-line) px-1.5 text-[0.75rem] leading-5 text-(--btn-muted)"
              >
                {ability}
              </span>
            ))}
          </span>
        )}
      </div>
    );
  };
  return (
    <>
      <span {...props} ref={anchor} {...dress({ ...looks, className, style }, "inline-flex max-w-full")}>
        <Button
          {...looks}
          size={size}
          variant={variant}
          disabled={disabled}
          aria-label={`${label}: ${now?.label ?? "none"}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => (open ? close() : show())}
          onKeyDown={(event) => event.key === "ArrowDown" && !open && (event.preventDefault(), show())}
        >
          <span className="inline-flex max-w-full items-center gap-1.5">
            <span className="truncate">{now?.label ?? "Choose a model"}</span>
            <ChevronDownIcon className="size-3.5! text-(--btn-muted)" />
          </span>
        </Button>
      </span>
      {open && (
        <div
          ref={panel}
          popover="manual"
          {...dress(
            looks,
            popupShape(still),
            "flex max-h-[min(30rem,70vh)] w-80 max-w-[calc(100vw-1rem)] flex-col p-0 text-sm",
          )}
        >
          {head}
          <div
            id={id}
            role="listbox"
            aria-label={label}
            className="min-h-0 flex-1 overflow-y-auto p-1 [scrollbar-width:thin]"
            onKeyDown={(event) => {
              const target = event.target as HTMLElement;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                target.click();
              } else if (rove(event) === null)
                type(event, [...event.currentTarget.querySelectorAll<HTMLElement>("[data-item]")]);
            }}
          >
            {groups.map(({ name, models: each }) =>
              name ? (
                <div
                  key={name}
                  role="group"
                  aria-label={name}
                  className="not-first:mt-1 not-first:border-t not-first:border-(--btn-line) not-first:pt-1"
                >
                  <p aria-hidden className="px-2.5 py-1.5 text-[0.75rem] text-(--btn-muted)">
                    {name}
                  </p>
                  {each.map(row)}
                </div>
              ) : (
                each.map(row)
              ),
            )}
            {shown.length === 0 && (
              <p role="presentation" className="px-2.5 py-6 text-center text-(--btn-muted)">
                {models.length ? "No model can do all of that" : "There are no models yet"}
              </p>
            )}
          </div>
          {foot?.(
            models.find((model) => idOfModel(model) === near),
            now,
          )}
        </div>
      )}
    </>
  );
}
