"use client";

import { useEffect, useSyncExternalStore, type ComponentProps } from "react";
import type { Look } from "@/lib/look";
import type { ButtonSize } from "./parts/button-props";
import { MonitorIcon, MoonIcon, SunIcon } from "./parts/signs";
import { ToggleButtonGroup } from "./toggle-button-group";

export type ThemeChoice = "light" | "dark" | "system";

export type ThemeSwitchProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** What is chosen, when you keep it yourself. */
    value?: ThemeChoice;
    /** What is chosen at the start. Left out, it is what the page already shows. */
    defaultValue?: ThemeChoice;
    /** Called with the choice. Save it here, and give it back the next time. */
    onValueChange?: (value: ThemeChoice) => void;
    /** Offers to follow the device too. */
    system?: boolean;
    /** Writes `data-theme` on the page. Turn it off to do that yourself. */
    apply?: boolean;
    /** Shows the words beside the icons. */
    showLabels?: boolean;
    /** What is being chosen, for screen readers. */
    label?: string;
    /** What the choices are called. */
    labels?: Partial<Record<ThemeChoice, string>>;
    /** How large it is. */
    size?: ButtonSize;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const icons = { light: <SunIcon />, dark: <MoonIcon />, system: <MonitorIcon /> };
const words = { light: "Light", dark: "Dark", system: "System" };
const DARK = "(prefers-color-scheme: dark)";

/** What the page says now. It hears of it when something else changes that. */
function follow(changed: () => void) {
  const seen = new MutationObserver(changed);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-choice"] });
  return () => seen.disconnect();
}
const read = () => document.documentElement.dataset.themeChoice ?? document.documentElement.dataset.theme ?? "";

function write(choice: ThemeChoice) {
  const page = document.documentElement;
  page.dataset.theme = choice === "system" ? (window.matchMedia(DARK).matches ? "dark" : "light") : choice;
  page.dataset.themeChoice = choice;
}

export function ThemeSwitch({
  value,
  defaultValue,
  onValueChange,
  system = true,
  apply = true,
  showLabels = false,
  label = "Theme",
  labels,
  size = "small",
  disabled = false,
  ...props
}: ThemeSwitchProps) {
  const found = useSyncExternalStore(follow, read, () => "") as ThemeChoice | "";
  const start = value ?? defaultValue;
  useEffect(() => {
    if (apply && start) write(start);
  }, [apply, start]);
  // Someone who follows the device sees it change with it.
  useEffect(() => {
    if (!apply || found !== "system") return;
    const media = window.matchMedia(DARK);
    const turn = () => write("system");
    media.addEventListener("change", turn);
    return () => media.removeEventListener("change", turn);
  }, [apply, found]);

  const choices = system ? (["light", "dark", "system"] as const) : (["light", "dark"] as const);
  const now = value ?? (apply ? found || defaultValue : undefined);
  return (
    <ToggleButtonGroup
      {...props}
      label={label}
      size={size}
      disabled={disabled}
      iconOnly={!showLabels}
      items={choices.map((choice) => ({
        value: choice,
        label: labels?.[choice] ?? words[choice],
        icon: icons[choice],
      }))}
      {...(apply || value !== undefined ? { value: now ?? null } : { defaultValue: defaultValue ?? "light" })}
      onValueChange={(next) => {
        if (!next) return;
        if (apply && value === undefined) write(next as ThemeChoice);
        onValueChange?.(next as ThemeChoice);
      }}
    />
  );
}
