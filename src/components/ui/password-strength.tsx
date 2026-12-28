"use client";

import { onScreen } from "@/lib/on-screen";
import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { useStill } from "./parts/button-parts";
import { CheckIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type PasswordRule = { label: string; met: (password: string) => boolean };

export type PasswordStrengthProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The password, when you have it. */
    value?: string;
    /** The `id` of the field it is typed in, to follow it there. */
    of?: string;
    /** What it needs. Each one is a step. */
    rules?: readonly PasswordRule[];
    /** The words for each step, from none to all. */
    words?: readonly string[];
    /** Hides the list of what it needs. */
    compact?: boolean;
    /** What it shows, for screen readers. */
    label?: string;
  };

const RULES: readonly PasswordRule[] = [
  { label: "12 characters or more", met: (text) => text.length >= 12 },
  { label: "Small and capital letters", met: (text) => /\p{Ll}/u.test(text) && /\p{Lu}/u.test(text) },
  { label: "A number", met: (text) => /\d/.test(text) },
  { label: "A sign, or a space", met: (text) => /[^\p{L}\d]/u.test(text) },
];
const WORDS = ["Very weak", "Weak", "Fair", "Good", "Strong"];

export function PasswordStrength({
  value,
  of,
  rules = RULES,
  words = WORDS,
  compact = false,
  label = "Strength of the password",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: PasswordStrengthProps) {
  const [typed, setTyped] = useState("");
  const still = useStill(motion);
  useEffect(() => {
    if (!of) return;
    const follow = () => setTyped((document.getElementById(of) as HTMLInputElement | null)?.value ?? "");
    const typedIn = (event: Event) => event.target instanceof HTMLElement && event.target.id === of && follow();
    follow();
    document.addEventListener("input", typedIn);
    return () => document.removeEventListener("input", typedIn);
  }, [of]);
  const text = value ?? typed;
  const met = rules.map((rule) => text !== "" && rule.met(text));
  const steps = met.filter(Boolean).length;
  const word = text ? words[Math.round((steps / (rules.length || 1)) * (words.length - 1))] : "Nothing yet";
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-[0.8125rem] leading-5",
      )}
    >
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={rules.length}
        aria-valuenow={steps}
        aria-valuetext={word}
        className="flex gap-1"
      >
        {rules.map((_, index) => (
          <span key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-(--btn-on-soft)">
            <span
              className={cn(
                "block h-full origin-left rounded-full bg-(--btn-live) rtl:origin-right",
                !still && "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                index >= steps && "scale-x-0",
              )}
            />
          </span>
        ))}
      </div>
      <p className="mt-1.5 flex justify-between gap-3">
        <span role="status" className="font-medium">
          {word}
        </span>
        <span aria-hidden className="text-(--btn-muted) tabular-nums">
          {steps} of {rules.length}
        </span>
      </p>
      {!compact && (
        <ul ref={onScreen} className="kazi-list m-0 mt-1.5 grid list-none gap-1 p-0">
          {rules.map((rule, index) => (
            <li key={rule.label} className={cn("flex items-center gap-2", !met[index] && "text-(--btn-muted)")}>
              <span
                aria-hidden
                className={cn(
                  "grid size-4 place-items-center rounded-full border",
                  met[index]
                    ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                    : "border-(--btn-faint)",
                )}
              >
                {met[index] && <CheckIcon weight="bold" size="0.625rem" />}
              </span>
              {rule.label}
              <span className="sr-only">{met[index] ? ", done" : ", still needed"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
