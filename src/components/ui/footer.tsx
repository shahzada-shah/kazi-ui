"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./parts/button-parts";
import { Go, type NavItem } from "./parts/nav-parts";
import { dress } from "./parts/dress";

export type FooterGroup = { label: string; items: readonly NavItem[] };

export type FooterProps = Omit<ComponentProps<"footer">, "children"> &
  Look & {
    /** Whose page it is. */
    logo?: ReactNode;
    /** A line or two under the logo. */
    description?: ReactNode;
    /** Links, each group under a name. */
    groups?: readonly FooterGroup[];
    /** Who owns it, at the very end. */
    copyright?: ReactNode;
    /** Links across from it, such as Privacy. */
    links?: readonly NavItem[];
    /** A line above it, or a quiet surface. */
    variant?: "line" | "surface";
  };

const link = cn(
  "inline-flex items-center gap-2 rounded-[0.25rem] text-(--btn-muted) no-underline transition-colors duration-150 hover:text-(--btn-tone) [&_svg]:size-4",
  line,
);

export function Footer({
  logo,
  description,
  groups = [],
  copyright,
  links = [],
  variant = "line",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: FooterProps) {
  const id = useId();
  const top = logo || description || groups.length > 0;
  const end = copyright || links.length > 0;
  return (
    <footer
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 border-t border-(--btn-line) text-start text-sm",
        variant === "surface" && "bg-(--btn-panel)",
      )}
    >
      {top && (
        <div className="flex flex-wrap justify-between gap-x-12 gap-y-8 px-6 py-10">
          {(logo || description) && (
            <div className="max-w-xs min-w-0">
              {logo && <div className="font-semibold tracking-[-0.01em]">{logo}</div>}
              {description && <div className="mt-2 leading-normal text-pretty text-(--btn-muted)">{description}</div>}
            </div>
          )}
          {groups.length > 0 && (
            <nav aria-label="Footer" className="flex flex-wrap gap-x-14 gap-y-8">
              {groups.map((group, index) => (
                <div key={index}>
                  <p id={`${id}-${index}`} className="mb-3 font-medium">
                    {group.label}
                  </p>
                  <ul role="list" aria-labelledby={`${id}-${index}`} className="grid list-none gap-2">
                    {group.items.map((item, at) => (
                      <li key={at}>
                        <Go item={item} className={link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          )}
        </div>
      )}
      {end && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4 text-[0.8125rem] text-(--btn-muted)",
            top && "border-t border-(--btn-line)",
          )}
        >
          <span>{copyright}</span>
          {links.length > 0 && (
            <ul role="list" className="flex list-none flex-wrap gap-x-5 gap-y-1">
              {links.map((item, index) => (
                <li key={index}>
                  <Go item={item} className={link} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </footer>
  );
}
