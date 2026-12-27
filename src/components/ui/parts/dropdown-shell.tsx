"use client";

import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import type { DropdownMode } from "../dropdown-items";
import { Chevron, colors, Icon, iconBox, openerLine, openerShape, sizes, Swap } from "./dropdown-parts";
import type { DropdownBaseProps, DropdownLabels } from "./dropdown-props";
import { surface, useOpener, type DropdownState } from "./use-dropdown";

type Given = DropdownBaseProps<DropdownMode>;

/** What the button says, and how much room it keeps. */
export function useSummary(
  state: DropdownState,
  words: DropdownLabels,
  { label, placeholder, icon }: Pick<Given, "label" | "placeholder" | "icon">,
  field = false,
) {
  const { actions, several, picked, named, every, source, still, keys } = state;
  const empty = placeholder ?? words.choose;
  const summary =
    picked.length === 0
      ? empty
      : field
        ? picked.map((each) => named(each).label).join(", ")
        : picked.length === 1
          ? named(picked[0]).label
          : words.picked(picked.length);
  // As wide as its longest option, so nothing beside it moves when another is picked.
  const reserve =
    !field && !actions && !source && every.length <= 40
      ? [...new Set([empty, ...every.map(({ item }) => item.label), ...(several ? [words.picked(every.length)] : [])])]
      : [];
  const shownIcon = (!several && picked[0] ? named(picked[0]).icon : undefined) ?? icon;
  return {
    empty,
    summary,
    shape: openerShape(keys),
    withIcon: shownIcon && <span className={iconBox}>{shownIcon}</span>,
    shown: (
      <span className="grid min-w-0 flex-1 text-start">
        {reserve.map((each) => (
          <span key={each} aria-hidden className="invisible col-start-1 row-start-1 h-0 max-w-56 truncate">
            {each}
          </span>
        ))}
        <Swap
          text={actions ? (label ?? words.more) : summary}
          still={still || several || actions}
          className={cn(
            "col-start-1 row-start-1 min-w-0 truncate",
            !field && "max-w-56",
            !actions && picked.length === 0 && "text-(--drop-muted)",
          )}
        />
      </span>
    ),
  };
}

export const clearButton =
  "grid size-7 place-items-center rounded-(--drop-corner) text-(--drop-muted) outline-none hover:bg-(--drop-hover) hover:text-(--drop-text) focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-(--drop-muted)";
export const Cross = ({ className = "size-3.5" }: { className?: string }) => (
  <Icon d="m4.5 4.5 7 7M11.5 4.5l-7 7" className={className} />
);

/** The button that opens the list: a form field, a button for a toolbar, quiet text or an icon. */
export function DropdownOpener({
  state,
  words,
  variant,
  id,
  ...given
}: { state: DropdownState; words: DropdownLabels; variant: "field" | "button" | "quiet" | "icon" } & Pick<
  Given,
  "id" | "label" | "placeholder" | "icon" | "hint" | "error" | "clearable"
>) {
  const { label, icon, hint, error, clearable } = given;
  const { base, trigger, actions, several, picked, open, disabled, clear } = state;
  const field = variant === "field";
  const { empty, summary, shown, shape, withIcon } = useSummary(state, words, given, field);
  const clears = Boolean(clearable) && picked.length > 0;
  const opener = {
    ...useOpener(state, clearable),
    id,
    "aria-label": actions ? undefined : `${label ?? empty}: ${summary}`,
  };

  if (field) {
    return (
      <div className="group/field relative">
        <button
          {...opener}
          id={id ?? `${base}-button`}
          aria-describedby={error || hint ? `${base}-note` : undefined}
          className={cn(
            shape,
            openerLine(open),
            "h-(--field) w-full gap-2 rounded-(--drop-corner-field) px-3 font-normal",
            clears && "pe-10",
            error && "border-(--drop-danger) hover:border-(--drop-danger)",
          )}
        >
          {withIcon}
          {shown}
          {several && picked.length > 1 && (
            <span
              aria-hidden
              className="grid h-5 min-w-5 place-items-center rounded-full bg-(--drop-hover) px-1.5 text-[0.6875rem] font-medium tabular-nums"
            >
              {picked.length}
            </span>
          )}
          {!clears && <Chevron open={open} />}
        </button>
        {clears && !disabled && (
          <button
            type="button"
            aria-label={words.clear}
            onClick={() => {
              clear();
              trigger.current?.focus({ preventScroll: true });
            }}
            className={cn(clearButton, "absolute end-1.5 top-1/2 -translate-y-1/2")}
          >
            <Cross />
          </button>
        )}
      </div>
    );
  }
  if (variant === "icon") {
    return (
      <button
        {...opener}
        aria-label={actions || !picked.length ? (label ?? words.more) : opener["aria-label"]}
        className={cn(
          shape,
          "size-(--field) justify-center rounded-(--drop-corner) text-(--drop-muted) hover:bg-(--drop-hover) hover:text-(--drop-text) [&_img]:size-full [&_img]:rounded-[inherit] [&_img]:object-cover [&_svg]:size-[1.125rem]",
          open && "bg-(--drop-hover) text-(--drop-text)",
        )}
      >
        {icon ?? <Icon dots />}
      </button>
    );
  }
  return variant === "button" ? (
    <button
      {...opener}
      className={cn(shape, openerLine(open), "h-(--field) gap-2 rounded-(--drop-corner) ps-3.5 pe-3")}
    >
      {withIcon}
      {!actions && label && <span className="font-normal text-(--drop-muted)">{label}</span>}
      {shown}
      <Chevron open={open} />
    </button>
  ) : (
    <button
      {...opener}
      className={cn(
        shape,
        "h-(--field) gap-1.5 rounded-(--drop-corner) px-2.5 text-(--drop-soft) hover:bg-(--drop-hover) hover:text-(--drop-text)",
        open && "bg-(--drop-hover) text-(--drop-text)",
      )}
    >
      {withIcon}
      {shown}
      <Chevron open={open} />
    </button>
  );
}

/** What is around a dropdown: its look, the label and the hint of a field, and its value for a form. */
export function DropdownShell({
  state: { base, actions, several, picked, disabled, setKeys },
  shape,
  labelFor,
  given: { label, hint, error, size = "medium", name, accent, theme, motion, corners, className, style },
  children,
  ...props
}: {
  state: DropdownState;
  shape: "field" | "plain" | "inline" | "none";
  labelFor?: string;
  given: Pick<
    Given,
    "label" | "hint" | "error" | "size" | "name" | "accent" | "theme" | "motion" | "corners" | "className" | "style"
  >;
} & ComponentProps<"div">) {
  const attributes = look({ accent, theme, motion, corners });
  const field = shape === "field";
  return (
    <div
      {...attributes}
      inert={disabled && shape === "plain"}
      onKeyUpCapture={(event) => event.key === "Tab" && setKeys(true)}
      onPointerDownCapture={() => setKeys(false)}
      className={cn(
        "text-start text-(--drop-text)",
        sizes[size],
        {
          field: "w-full max-w-72",
          plain: cn(surface, "w-full max-w-72"),
          inline: "inline-flex max-w-full align-middle",
          none: "",
        }[shape],
        disabled && "opacity-50",
        className,
      )}
      style={{ ...colors(Boolean(theme), Boolean(accent)), ...attributes.style, ...style } as CSSProperties}
      {...props}
    >
      {field && label && (
        <label
          htmlFor={labelFor ?? `${base}-button`}
          className="mb-2 block w-fit text-[0.93em] leading-none font-medium tracking-[-0.005em]"
        >
          {label}
        </label>
      )}
      {children}
      {field && (error || hint) && (
        <p
          id={`${base}-note`}
          className={cn("mt-1.5 text-[0.8125rem] leading-snug", error ? "text-(--drop-danger)" : "text-(--drop-muted)")}
        >
          {error || hint}
        </p>
      )}
      {name &&
        !actions &&
        (several ? (
          picked.map((each) => <input key={each} type="hidden" name={name} value={each} />)
        ) : (
          <input type="hidden" name={name} value={picked[0] ?? ""} />
        ))}
    </div>
  );
}
