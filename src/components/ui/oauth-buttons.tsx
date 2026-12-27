"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Badge } from "./badge";
import { Button } from "./button";
import type { ButtonSize, ButtonVariant } from "./parts/button-props";
import { dress } from "./parts/dress";
import { providerMarks } from "./parts/provider-marks";
import { BuildingIcon, KeyIcon } from "./parts/signs";

export type OAuthProviderName = "google" | "github" | "apple" | "microsoft" | "sso" | "passkey";
export type OAuthProvider = {
  /** What you get when it is pressed. */
  id: string;
  /** What it is called. */
  name: string;
  /** Its mark, in one color. */
  icon?: ReactNode;
};
export type OAuthButtonsProps = Omit<ComponentProps<"div">, "children" | "onSelect"> &
  Look & {
    /** Who people can sign in with, in order. Others come with a name and an icon of their own. */
    providers?: readonly (OAuthProviderName | OAuthProvider)[];
    /** Runs when one is pressed. With a promise, that button waits and the others rest. */
    onSignIn?: (provider: string) => void | Promise<unknown>;
    /** The one that waits, when you keep that yourself. */
    busy?: string | null;
    /** The one used the last time. It gets a small note. */
    last?: string;
    /** What that note says. */
    lastLabel?: string;
    /** Under each other, two beside each other, or only the marks. */
    layout?: "stack" | "grid" | "marks";
    /** What a button says, with the name in it. */
    say?: (name: string) => string;
    /** How much they stand out. */
    variant?: ButtonVariant;
    /** How large they are. */
    size?: ButtonSize;
    /** Dims all of them. */
    disabled?: boolean;
    /** What they are, for screen readers. */
    label?: string;
  };

const known: Record<OAuthProviderName, OAuthProvider> = {
  google: { id: "google", name: "Google", icon: providerMarks.google },
  github: { id: "github", name: "GitHub", icon: providerMarks.github },
  apple: { id: "apple", name: "Apple", icon: providerMarks.apple },
  microsoft: { id: "microsoft", name: "Microsoft", icon: providerMarks.microsoft },
  sso: { id: "sso", name: "single sign-on", icon: <BuildingIcon /> },
  passkey: { id: "passkey", name: "a passkey", icon: <KeyIcon /> },
};
const usual: readonly OAuthProviderName[] = ["google", "github"];

export function OAuthButtons({
  providers = usual,
  onSignIn,
  busy,
  last,
  lastLabel = "Last used",
  layout = "stack",
  say = (name) => `Continue with ${name}`,
  variant = "outline",
  size = "medium",
  disabled = false,
  label = "Ways to sign in",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: OAuthButtonsProps) {
  const looks = { accent, theme, motion, corners };
  const [pending, setPending] = useState<string | null>(null);
  const waiting = busy === undefined ? pending : busy;
  const press = async (id: string) => {
    if (waiting) return;
    setPending(id);
    try {
      await onSignIn?.(id);
    } catch {
      // The app says what went wrong. Here, people can try again.
    }
    setPending(null);
  };
  const marks = layout === "marks";
  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      {...dress(
        { ...looks, className, style },
        "w-full min-w-0 gap-2",
        marks ? "flex flex-wrap justify-center" : "grid",
        layout === "grid" && "grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))]",
      )}
    >
      {providers.map((given) => {
        const { id, name, icon } = typeof given === "string" ? known[given] : given;
        const here = last === id;
        const shared = {
          ...looks,
          size,
          variant,
          icon,
          busy: waiting === id,
          disabled: disabled || (waiting !== null && waiting !== id),
          onClick: () => void press(id),
        };
        return (
          <div key={id} className={cn("relative", !marks && "grid")}>
            {marks ? (
              <Button {...shared} aria-label={here ? `${say(name)}, ${lastLabel.toLowerCase()}` : say(name)} />
            ) : (
              <Button {...shared} className="w-full">
                {say(name)}
                {here && <span className="sr-only">, {lastLabel.toLowerCase()}</span>}
              </Button>
            )}
            {here &&
              (marks ? (
                <span
                  aria-hidden
                  className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full border-2 border-(--btn-panel) bg-(--btn-tone)"
                />
              ) : (
                <span aria-hidden className="pointer-events-none absolute end-0 -top-2 me-3">
                  <Badge {...looks} size="small" variant="solid">
                    {lastLabel}
                  </Badge>
                </span>
              ))}
          </div>
        );
      })}
    </div>
  );
}
