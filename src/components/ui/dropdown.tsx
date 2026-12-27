"use client";

import type { DropdownGroup, DropdownItem, DropdownItems, DropdownMode } from "./dropdown-items";
import { DropdownList } from "./parts/dropdown-list";
import { DropdownOpener, DropdownShell } from "./parts/dropdown-shell";
import {
  english,
  type DropdownBaseProps,
  type DropdownLabels,
  type DropdownSource,
  type DropdownValue,
} from "./parts/dropdown-props";
import { DropdownPanel, useDropdown } from "./parts/use-dropdown";

export type { DropdownGroup, DropdownItem, DropdownItems, DropdownLabels, DropdownMode, DropdownSource, DropdownValue };

export type DropdownProps<Mode extends DropdownMode = "single"> = DropdownBaseProps<Mode> & {
  /** What opens it: a form field, a button for a toolbar, quiet text or an icon. Plain is the list by itself, always open. */
  variant?: "field" | "button" | "quiet" | "icon" | "plain";
  /** Its own words, for another language. */
  labels?: Partial<DropdownLabels>;
};

export function Dropdown<Mode extends DropdownMode = "single">({
  items,
  mode,
  variant = "field",
  value,
  defaultValue,
  onValueChange,
  onAction,
  onOpenChange,
  label,
  placeholder,
  hint,
  error,
  icon,
  search,
  onCreate,
  clearable = false,
  checkMotion = "draw",
  checkSpeed = "normal",
  max,
  header,
  known,
  align = "start",
  size = "medium",
  name,
  disabled = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: DropdownProps<Mode>) {
  const words = { ...english, ...labels };
  const plain = variant === "plain";
  const field = variant === "field";
  const state = useDropdown(
    {
      items,
      mode,
      value,
      defaultValue,
      onValueChange,
      onAction,
      onOpenChange,
      search,
      onCreate,
      checkMotion,
      checkSpeed,
      max,
      header,
      known,
      disabled,
      motion,
    },
    words,
    { plain },
  );
  const list = { ...state.list, name: label ?? placeholder ?? words.more };

  return (
    <DropdownShell
      state={state}
      shape={field ? "field" : plain ? "plain" : "inline"}
      labelFor={id}
      given={{ label, hint, error, size, name, accent, theme, motion, corners, className, style }}
      {...props}
    >
      {plain ? (
        <DropdownList {...list} />
      ) : (
        <>
          <DropdownOpener
            state={state}
            words={words}
            variant={variant}
            {...{ id, label, placeholder, icon, hint, error, clearable }}
          />
          <DropdownPanel
            state={state}
            from={() => state.trigger.current?.getBoundingClientRect()}
            align={align}
            matchWidth={field}
            within={[state.trigger]}
          >
            <DropdownList {...list} />
          </DropdownPanel>
        </>
      )}
    </DropdownShell>
  );
}
