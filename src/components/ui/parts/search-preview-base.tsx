"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";
import { GlobeIcon } from "./signs";

export type SearchPreviewBaseProps = Omit<ComponentProps<"div">, "children" | "title"> &
  Look & {
    /** The title of the page. */
    title?: string;
    /** Its description. */
    description?: string;
    /** Its address. */
    url?: string;
    /** The name of the site. Left out, it is the start of the address. */
    site?: string;
    /** The small picture beside the name. */
    icon?: ReactNode;
    /** What someone searched for. Those words are bold. */
    query?: string;
    /** As wide as on a phone, or as on a computer. */
    device?: "phone" | "computer";
    /** How many characters fit, for the title and the description. */
    limits?: { title?: number; description?: number };
    /** Leaves out how long the two are. */
    hideLengths?: boolean;
    /** What it says in place of what is missing. */
    labels?: { title?: string; description?: string; noTitle?: string; noDescription?: string };
  };

/** Where a page stands: the site, and the way to it. */
export const placeOf = (url: string) => {
  const [host = "", ...path] = url
    .replace(/^\w+:\/\//, "")
    .split(/[?#]/)[0]
    .split("/")
    .filter(Boolean);
  return { host, path };
};
/** Cuts at a word, the way a search engine does. */
const cutAt = (text: string, most: number) => {
  if (text.length <= most) return text;
  const short = text.slice(0, most - 1);
  return `${short.slice(0, Math.max(short.lastIndexOf(" "), most * 0.6)).trimEnd()} …`;
};
/** So that a dot or a bracket someone searched for is only that. */
const asWritten = (word: string) => word.replace(/[^\p{L}\p{N}\s]/gu, "\\$&");
const bold = (text: string, query?: string) => {
  const wanted = query?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (!wanted.length) return text;
  const any = new RegExp(`(${wanted.map(asWritten).join("|")})`, "gi");
  return text.split(any).map((piece, index) =>
    index % 2 ? (
      <b key={index} className="font-semibold text-(--btn-text)">
        {piece}
      </b>
    ) : (
      piece
    ),
  );
};

/** How long a text is beside what fits. */
function Length({ name, text, least, most }: { name: string; text: string; least: number; most: number }) {
  const long = text.length;
  const says = !long ? "missing" : long > most ? `${long - most} too long` : long < least ? "short" : "fits";
  return (
    <div className="min-w-0 flex-1 basis-40">
      <p className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
        <span>
          {name} <span className={says === "fits" ? "text-(--btn-muted)" : "text-(--btn-amber)"}>{says}</span>
        </span>
        <span className={cn("text-(--btn-muted)", fact)}>
          {long}/{most}
        </span>
      </p>
      <span aria-hidden className="mt-1.5 block h-1 overflow-hidden rounded-full bg-(--btn-soft-hover)">
        <span
          className={cn("block h-full rounded-full", says === "fits" ? "bg-(--btn-live)" : "bg-(--btn-amber)")}
          style={{ width: `${Math.min(100, (long / most) * 100)}%` }}
        />
      </span>
    </div>
  );
}

export function SearchPreviewBase({
  title = "",
  description = "",
  url = "example.com",
  site,
  icon,
  query,
  device = "computer",
  limits,
  hideLengths = false,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  top,
  view,
  ...props
}: SearchPreviewBaseProps & {
  /** Over the preview. */
  top?: ReactNode;
  /** In place of the search result. */
  view?: ReactNode;
}) {
  const most = { title: 60, description: device === "phone" ? 120 : 160, ...limits };
  const { host, path } = placeOf(url);
  const say = {
    title: "Title",
    description: "Description",
    noTitle: "This page has no title",
    noDescription: "Without a description, a search engine picks a few lines of the page.",
    ...labels,
  };
  return (
    <div
      {...props}
      {...dress({ accent, theme, motion, corners, className, style }, "w-full min-w-0 text-start text-sm")}
    >
      {top}
      {view ?? (
        <figure
          aria-label="How it looks in a search"
          className={cn(panel, "m-0 px-5 py-4", device === "phone" && "max-w-90")}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-(--btn-soft) text-(--btn-muted) [&_svg]:size-4"
            >
              {icon ?? <GlobeIcon />}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate">{site ?? host.replace(/^www\./, "")}</span>
              <span className="block truncate text-xs text-(--btn-muted)">{[host, ...path].join(" › ")}</span>
            </span>
          </div>
          <p
            className={cn(
              "mt-2.5 text-lg leading-snug font-medium tracking-[-0.01em] text-pretty",
              !title && "text-(--btn-muted)",
            )}
          >
            {title ? cutAt(title, most.title) : say.noTitle}
          </p>
          <p className="mt-1 leading-normal text-pretty text-(--btn-muted)">
            {description ? bold(cutAt(description, most.description), query) : say.noDescription}
          </p>
        </figure>
      )}
      {!hideLengths && (
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          <Length name={say.title} text={title} least={most.title / 2} most={most.title} />
          <Length name={say.description} text={description} least={most.description * 0.44} most={most.description} />
        </div>
      )}
    </div>
  );
}
