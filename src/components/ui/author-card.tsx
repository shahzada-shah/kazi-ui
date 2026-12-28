"use client";

import { onScreen } from "@/lib/on-screen";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "./avatar";
import { MaybeLink } from "./parts/article-parts";
import { line } from "./parts/button-parts";
import { dress, panel } from "./parts/dress";

export type AuthorLink = {
  /** What it is, such as `Website`. */
  label: string;
  href: string;
  /** A sign in place of the words. */
  icon?: ReactNode;
};
export type AuthorCardProps = Omit<ComponentProps<"section">, "children"> &
  Look & {
    /** Who it is. */
    name?: string;
    /** A page with all they wrote. */
    href?: string;
    /** The address of a picture. */
    src?: string;
    /** What they do. */
    role?: string;
    /** A few lines about them. */
    bio?: ReactNode;
    /** Where else they are. */
    links?: readonly AuthorLink[];
    /** Something at the end, such as a button to follow them. */
    action?: ReactNode;
    /** A panel with a line around it, or a line over it for the foot of an article. */
    variant?: "card" | "plain";
  };

export function AuthorCard({
  name = "",
  href,
  src,
  role,
  bio,
  links = [],
  action,
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: AuthorCardProps) {
  const looks = { accent, theme, motion, corners };
  return (
    <section
      aria-label={name ? `About ${name}` : "About the author"}
      {...props}
      {...dress(
        { ...looks, className, style },
        "@container w-full min-w-0 text-start text-sm",
        variant === "card" ? cn(panel, "p-5") : "border-t border-(--btn-line) pt-6",
      )}
    >
      <div className="flex flex-col gap-4 @sm:flex-row">
        <span aria-hidden>
          <Avatar {...looks} name={name} src={src} size={56} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-[-0.01em]">
                <MaybeLink href={href}>{name}</MaybeLink>
              </p>
              {role && <p className="text-[0.8125rem] text-(--btn-muted)">{role}</p>}
            </div>
            {action}
          </div>
          {bio && <div className="mt-3 max-w-[60ch] leading-relaxed text-pretty text-(--btn-muted)">{bio}</div>}
          {links.length > 0 && (
            <ul
              ref={onScreen}
              role="list"
              className="kazi-list mx-0 mt-3 mb-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0"
            >
              {links.map(({ label, href: to, icon }) => (
                <li key={label}>
                  <a
                    href={to}
                    aria-label={icon ? label : undefined}
                    title={icon ? label : undefined}
                    className={cn(
                      "text-[0.8125rem] text-(--btn-muted) transition-colors duration-150 hover:text-(--btn-text) [&_svg]:size-4.5",
                      icon
                        ? "-m-1.5 grid place-items-center p-1.5"
                        : "underline decoration-(--btn-faint) underline-offset-4",
                      line,
                    )}
                  >
                    {icon ?? label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
