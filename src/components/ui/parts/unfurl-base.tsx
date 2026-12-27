"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Skeleton } from "../skeleton";
import { line } from "./button-parts";
import { dress, panel } from "./dress";
import { GlobeIcon } from "./signs";

export type LinkPreviewData = {
  /** The address. */
  href?: string;
  /** What the page is called. Left out, it is the address. */
  title?: string;
  /** Where it is. Left out, it is read from the address. */
  domain?: string;
  description?: string;
  /** A picture of the page. */
  image?: string;
  /** What the picture shows. Leave it out when the title says the same. */
  imageAlt?: string;
  /** The small sign of the site. */
  icon?: string;
};

export type UnfurlBaseProps = Omit<ComponentProps<"a">, "children" | "href" | "title"> &
  Look &
  LinkPreviewData & {
    /** Your app is still asking for it. */
    loading?: boolean;
    /** The picture beside the words, or over them. */
    layout?: "row" | "stacked";
    /** Opens in a new tab. */
    newTab?: boolean;
  };

export const domainOf = (href = "") => /^[a-z][\w+.-]*:\/\/(?:www\.)?([^/?#:]+)/i.exec(href)?.[1] ?? "";

/** The sign of a site, or a globe when there is none or it does not load. */
export function SiteSign({ icon, className }: { icon?: string; className?: string }) {
  const [broken, setBroken] = useState<string>();
  return icon && broken !== icon ? (
    <img
      src={icon}
      alt=""
      onError={() => setBroken(icon)}
      className={cn("size-4 shrink-0 rounded-[0.1875rem]", className)}
    />
  ) : (
    <GlobeIcon size="1rem" className={cn("shrink-0 text-(--btn-muted)", className)} />
  );
}

export function UnfurlBase({
  href,
  title,
  domain,
  description,
  image,
  imageAlt = "",
  icon,
  loading = false,
  layout = "row",
  newTab = true,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  end,
  bare = false,
  ...props
}: UnfurlBaseProps & {
  /** Stands under the words. */
  end?: ReactNode;
  /** Without its frame, inside of something else. */
  bare?: boolean;
}) {
  const [broken, setBroken] = useState<string>();
  const looks = { accent, theme, motion, corners };
  const site = domain ?? domainOf(href);
  const pictured = image && broken !== image;
  const row = layout === "row";
  const shape = cn(
    !bare && panel,
    "group/link grid w-full min-w-0 overflow-clip text-start text-inherit no-underline",
    row && pictured && "grid-cols-[minmax(0,1fr)_minmax(5rem,30%)]",
  );
  if (loading)
    return (
      <div aria-busy="true" {...dress({ ...looks, className, style }, shape, "gap-2 p-4")}>
        <span role="status" className="sr-only">
          Loading {site || "the link"}
        </span>
        <span aria-hidden className="contents">
          <Skeleton {...looks} shape="text" rows={3} label="" />
        </span>
      </div>
    );
  return (
    <a
      {...props}
      href={href}
      {...(newTab && { target: "_blank", rel: "noreferrer" })}
      {...dress(
        { ...looks, className, style },
        shape,
        line,
        "transition-colors duration-150 hover:[--fill:var(--btn-float)]",
      )}
    >
      {pictured && (
        <span
          className={cn(
            "relative block bg-(--btn-soft)",
            row ? "order-last min-h-24 border-s border-(--btn-line)" : "aspect-[1.91] border-b border-(--btn-line)",
          )}
        >
          <img
            src={image}
            alt={imageAlt}
            loading="lazy"
            onError={() => setBroken(image)}
            className="absolute inset-0 size-full max-w-none object-cover"
          />
        </span>
      )}
      <span className="grid min-w-0 content-center gap-1 p-4">
        <span className="flex min-w-0 items-center gap-2 text-[0.8125rem] text-(--btn-muted)">
          <SiteSign icon={icon} />
          <span className="truncate">{site || href}</span>
        </span>
        <span className="line-clamp-2 text-sm font-medium text-pretty decoration-(--btn-faint) underline-offset-4 group-hover/link:underline">
          {title ?? href ?? "A page"}
        </span>
        {description && (
          <span className="line-clamp-2 text-[0.8125rem] leading-normal text-pretty text-(--btn-muted)">
            {description}
          </span>
        )}
        {end}
      </span>
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
