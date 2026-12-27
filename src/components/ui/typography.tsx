"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { line } from "./parts/button-parts";
import { CopyButton } from "./parts/copy-button";
import { CheckIcon, ExternalLinkIcon } from "./parts/signs";
import { Outline, shaped } from "./parts/shaped";
import { dress } from "./parts/dress";

/* Text on a page, each kind with a part of its own. None brings a margin: the space between them comes from around them. */

export type TypographyProps = ComponentProps<"div"> &
  Look & {
    /** Headings, paragraphs and the rest, one under the other. */
    children?: ReactNode;
    /** The space between them. A heading gets more above it than below. */
    gap?: "small" | "medium" | "large";
    /** Keeps lines short enough to read. */
    narrow?: boolean;
  };

const gaps = { small: "[--gap:0.625rem]", medium: "[--gap:1rem]", large: "[--gap:1.5rem]" };

/** A page of text. It spaces what is in it. */
export function Typography({
  children,
  gap = "medium",
  narrow = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TypographyProps) {
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid min-w-0 gap-(--gap) [&>:is(h1,h2,h3,h4):not(:first-child)]:mt-(--gap)",
        gaps[gap],
        narrow && "max-w-[42rem]",
      )}
    >
      {children}
    </div>
  );
}

export type HeadingProps = ComponentProps<"h2"> &
  Look & {
    /** Its place in the outline of the page. */
    level?: 1 | 2 | 3 | 4;
    /** 32 pixels for a page, 20 for a section, 16 for a part of one. Left out, it follows the level. */
    size?: "page" | "section" | "small";
  };

const headings = {
  page: "text-[2rem] leading-[1.15] tracking-[-0.035em]",
  section: "text-xl leading-snug tracking-[-0.02em]",
  small: "text-base leading-snug tracking-[-0.01em]",
};

export function Heading({ level = 2, size, accent, theme, motion, corners, className, style, ...props }: HeadingProps) {
  const Tag = `h${level}` as "h2";
  return (
    <Tag
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "font-semibold text-balance",
        headings[size ?? (level === 1 ? "page" : level === 2 ? "section" : "small")],
      )}
    />
  );
}

export type ParagraphProps = ComponentProps<"p"> &
  Look & {
    /** 14 pixels, or 15 for longer reading. */
    size?: "medium" | "large";
    /** Quieter, for text beside something that matters more. */
    muted?: boolean;
  };

export function Paragraph({
  size = "medium",
  muted = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ParagraphProps) {
  return (
    <p
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        size === "large" ? "text-[0.9375rem] leading-[1.65]" : "text-sm leading-relaxed",
        "text-pretty",
        muted && "text-(--btn-muted)",
      )}
    />
  );
}

export type TextProps = ComponentProps<"span"> &
  Look & {
    /** Lead opens a page. Muted and small step back. Strong stands out, and mono is for code and numbers. */
    variant?: "lead" | "muted" | "small" | "strong" | "mono";
  };

const texts = {
  lead: "text-base leading-relaxed text-(--btn-muted)",
  muted: "text-(--btn-muted)",
  small: "text-[0.8125rem] leading-snug text-(--btn-muted)",
  strong: "font-medium",
  mono: "rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-soft) px-[0.35em] py-[0.1em] font-mono text-[0.875em] tracking-tight tabular-nums",
};
const tags = { lead: "span", muted: "span", small: "small", strong: "strong", mono: "code" } as const;

export function Text({ variant = "muted", accent, theme, motion, corners, className, style, ...props }: TextProps) {
  const Tag = tags[variant] as "span";
  return <Tag {...props} {...dress({ accent, theme, motion, corners, className, style }, texts[variant])} />;
}

export type TextLinkProps = ComponentProps<"a"> &
  Look & {
    /** Opens in a new tab, and says so. */
    external?: boolean;
    /** Has its line all the time, or only under the pointer. */
    underline?: "always" | "hover";
    /** What a screen reader adds to one that opens a new tab. */
    externalLabel?: string;
  };

export function TextLink({
  external = false,
  underline = "hover",
  externalLabel = "opens in a new tab",
  children,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: TextLinkProps) {
  return (
    <a
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "rounded-[0.25rem] font-medium text-(--btn-tone) underline underline-offset-[0.22em] transition-[text-decoration-color] duration-150 hover:decoration-current",
        underline === "always" ? "decoration-(--btn-faint)" : "decoration-transparent",
        line,
      )}
    >
      {children}
      {external && (
        <>
          <ExternalLinkIcon
            size="0.95em"
            weight="bold"
            className="ms-[0.2em] inline-block align-[-0.08em] opacity-65"
          />
          <span className="sr-only"> ({externalLabel})</span>
        </>
      )}
    </a>
  );
}

export type BlockquoteProps = Omit<ComponentProps<"figure">, "cite"> &
  Look & {
    /** The words. */
    children?: ReactNode;
    /** Who said it, or where it stands. */
    cite?: ReactNode;
    /** The address it was taken from. */
    source?: string;
    size?: "medium" | "large";
  };

export function Blockquote({
  children,
  cite,
  source,
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: BlockquoteProps) {
  return (
    <figure
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "border-s border-(--btn-faint) ps-5")}
    >
      <blockquote
        cite={source}
        className={cn(
          "text-pretty",
          size === "large" ? "text-xl leading-normal tracking-[-0.015em]" : "text-[0.9375rem] leading-[1.65]",
        )}
      >
        {children}
      </blockquote>
      {cite && (
        <figcaption className="mt-2.5 text-[0.8125rem] text-(--btn-muted)">
          {source ? (
            <a href={source} className={cn("text-inherit no-underline hover:underline", line)}>
              {cite}
            </a>
          ) : (
            cite
          )}
        </figcaption>
      )}
    </figure>
  );
}

export type FigureProps = Omit<ComponentProps<"img">, "children"> &
  Look & {
    /** A line under the picture. */
    caption?: ReactNode;
    /** Its shape, such as `16 / 9`. What does not fit is cut off. */
    ratio?: string;
    /** A thin line around it, for a picture as light or dark as the page. */
    outlined?: boolean;
    /** Something other than a picture address, such as an element of your framework. */
    children?: ReactNode;
  };

export function Figure({
  caption,
  ratio,
  outlined = true,
  children,
  alt = "",
  src,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: FigureProps) {
  return (
    <figure {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0")}>
      <div className={shaped} style={{ aspectRatio: ratio }}>
        {children ?? (src && <img loading="lazy" decoding="async" {...props} src={src} alt={alt} />)}
        {outlined && <Outline />}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-snug text-pretty text-(--btn-muted)">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export type ListProps = Omit<ComponentProps<"ul">, "children"> &
  Look & {
    /** What is in it, one by one. */
    items?: readonly ReactNode[];
    /** Dots, numbers in order, or a check before each. */
    variant?: "dots" | "numbers" | "checks";
    size?: "medium" | "large";
  };

export function List({
  items = [],
  variant = "dots",
  size = "medium",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ListProps) {
  const Tag = (variant === "numbers" ? "ol" : "ul") as "ul";
  return (
    <Tag
      role="list"
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "grid list-none gap-2 text-pretty [counter-reset:row]",
        size === "large" ? "text-[0.9375rem] leading-relaxed" : "text-sm leading-normal",
      )}
    >
      {items.map((item, index) => (
        <li
          key={index}
          className={cn(
            "relative ps-7",
            variant === "numbers" &&
              "[counter-increment:row] before:absolute before:start-0 before:top-[0.14em] before:font-mono before:text-[0.85em] before:leading-[inherit] before:text-(--btn-muted) before:tabular-nums before:content-[counter(row)]",
          )}
        >
          {variant === "dots" && (
            <span aria-hidden className="absolute start-1.5 top-[0.6em] size-1 rounded-full bg-(--btn-muted)" />
          )}
          {variant === "checks" && (
            <CheckIcon size="1.15em" className="absolute start-0 top-[0.18em] text-(--btn-muted)" />
          )}
          {item}
        </li>
      ))}
    </Tag>
  );
}

export type DescriptionItem = {
  term: ReactNode;
  detail: ReactNode;
  /** In a grid: makes a link of the value. */
  href?: string;
  /** In a grid: adds a button that copies this, or the value itself with `true`. */
  copy?: boolean | string;
};
export type DescriptionListProps = Omit<ComponentProps<"dl">, "children"> &
  Look & {
    /** What each thing is called, and what it is. In a grid, a row can also lead somewhere, or be copied. */
    items?: readonly DescriptionItem[];
    /** Beside each other with a line between the rows, one under the other, or a close grid for keys and values. */
    variant?: "rows" | "stacked" | "grid";
  };

export function DescriptionList({
  items = [],
  variant = "rows",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: DescriptionListProps) {
  if (variant === "grid")
    return (
      <dl
        {...props}
        {...dress(
          { accent, theme, motion, corners, className, style },
          "grid w-full grid-cols-[minmax(5rem,max-content)_minmax(0,1fr)_auto] text-[0.8125rem] leading-5",
        )}
      >
        {items.map(({ term, detail, href, copy }, index) => {
          const text =
            typeof copy === "string"
              ? copy
              : copy && (typeof detail === "string" || typeof detail === "number")
                ? String(detail)
                : undefined;
          return (
            <div
              key={index}
              className="col-span-full grid min-h-9 grid-cols-subgrid items-center gap-x-4 not-first:border-t not-first:border-(--btn-line)"
            >
              <dt className="py-1.5 text-(--btn-muted)">{term}</dt>
              <dd
                className={cn(
                  "m-0 min-w-0 py-1.5 font-mono text-[0.75rem] tabular-nums wrap-anywhere",
                  text === undefined && "col-span-2",
                )}
              >
                {href ? <TextLink href={href}>{detail}</TextLink> : detail}
              </dd>
              {text !== undefined && (
                <dd className="m-0 flex">
                  <CopyButton
                    {...{ accent, theme, motion, corners }}
                    value={text}
                    label={typeof term === "string" ? `Copy ${term}` : "Copy"}
                  />
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    );
  const side = variant === "rows";
  return (
    <dl
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full text-sm leading-normal",
        !side && "grid gap-4",
      )}
    >
      {items.map(({ term, detail }, index) => (
        <div
          key={index}
          className={cn(
            side &&
              "grid gap-x-6 gap-y-0.5 py-3 not-first:border-t not-first:border-(--btn-line) sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
          )}
        >
          <dt className={side ? "text-(--btn-muted)" : "font-medium"}>{term}</dt>
          <dd className={cn("min-w-0 text-pretty", !side && "text-(--btn-muted)")}>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export type HrProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** A word in the middle of the line, such as "or". */
    label?: ReactNode;
  };

export function Hr({ label, accent, theme, motion, corners, className, style, ...props }: HrProps) {
  const rule = "h-px flex-1 bg-(--btn-line)";
  return (
    <div
      role={label ? undefined : "separator"}
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "flex w-full items-center gap-3 text-[0.8125rem] text-(--btn-muted)",
      )}
    >
      <span aria-hidden className={rule} />
      {label && (
        <>
          <span>{label}</span>
          <span aria-hidden className={rule} />
        </>
      )}
    </div>
  );
}
