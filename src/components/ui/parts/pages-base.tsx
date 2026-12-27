"use client";

import { useEffect, useId, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { fact, line } from "./button-parts";
import { dress, panel } from "./dress";
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, FileTextIcon, MinusIcon, PlusIcon } from "./signs";

export type FilePage = {
  /** A picture of the page. */
  picture?: string;
  /** Or anything you draw, such as a canvas. */
  content?: ReactNode;
  /** The words on it. Screen readers get them in place of the picture. */
  text?: string;
};
export type PagesBaseProps<Page extends FilePage = FilePage> = Omit<ComponentProps<"section">, "children" | "title"> &
  Look & {
    /** The name of the file. */
    name?: string;
    /** A few words more, such as `PDF, 2 MB`. */
    detail?: string;
    /** Its pages. */
    pages?: readonly Page[];
    /** The page that shows, from 1, when you keep it yourself. */
    page?: number;
    /** The page that shows at the start. */
    defaultPage?: number;
    /** Runs when another page shows. */
    onPageChange?: (page: number) => void;
    /** The shape of a page, as `"3 / 4"`. */
    ratio?: string;
    /** The address of the file. With it there is a button that saves it. */
    href?: string;
    /** Leaves out the small pages at the side. */
    hideThumbnails?: boolean;
    /** How high it is, such as `28rem`. */
    height?: string;
    /** What it says without any pages. */
    empty?: ReactNode;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  page: "Page",
  pages: "Pages",
  before: "The page before",
  next: "The next page",
  larger: "Larger",
  smaller: "Smaller",
  download: "Download",
};
const NONE: readonly never[] = [];
const ZOOMS = [50, 75, 100, 125, 150, 200, 300];

export type PagesParts<Page extends FilePage> = {
  /** Lies over a page. */
  over?: (page: Page, index: number) => ReactNode;
  /** Before the buttons at the end. */
  tools?: ReactNode;
  /** Takes the place of the page. */
  swap?: (page: Page, index: number) => ReactNode;
};

export function PagesBase<Page extends FilePage>({
  name = "File",
  detail,
  pages = NONE,
  page,
  defaultPage = 1,
  onPageChange,
  ratio = "3 / 4",
  href,
  hideThumbnails = false,
  height = "28rem",
  empty = "There is nothing to show of this file",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: PagesBaseProps<Page> & { parts?: PagesParts<Page> }) {
  const say = { ...words, ...labels };
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const strip = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useKept(page, defaultPage, onPageChange);
  const [zoom, setZoom] = useKept<number>(undefined, 100);
  const at = Math.min(pages.length, Math.max(1, kept)) - 1;
  const now = pages[at];
  const go = (to: number) => to >= 0 && to < pages.length && to !== at && setKept(to + 1);
  const size = (way: 1 | -1) => ZOOMS[ZOOMS.indexOf(zoom) + way];
  const side = !hideThumbnails && pages.length > 1;
  useEffect(() => {
    const [box, small] = [strip.current, strip.current?.querySelector<HTMLElement>("[aria-current]")];
    if (box && small) box.scrollTop = small.offsetTop - box.clientHeight / 2 + small.offsetHeight / 2;
  }, [at]);
  const keys = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget || event.altKey || event.metaKey || event.ctrlKey) return;
    const to = {
      PageDown: at + 1,
      PageUp: at - 1,
      Home: 0,
      End: pages.length - 1,
      ...(zoom <= 100 && { ArrowLeft: at - 1, ArrowRight: at + 1 }),
    }[event.key];
    const larger = { "+": 1, "=": 1, "-": -1 }[event.key] as 1 | -1 | undefined;
    if (to !== undefined) go(to);
    else if (larger) setZoom(size(larger) ?? zoom);
    else if (event.key === "0") setZoom(100);
    else return;
    event.preventDefault();
  };
  const draw = (each: Page, alt: string) =>
    each.content ??
    (each.picture ? (
      <img src={each.picture} alt={alt} className="size-full object-cover" />
    ) : (
      <p
        aria-hidden={!alt || undefined}
        className="size-full overflow-hidden p-[8%] text-[0.75rem] leading-relaxed whitespace-pre-line"
      >
        {each.text}
      </p>
    ));
  const small = { ...looks, size: "small" as const, variant: "quiet" as const };
  return (
    <section
      aria-label={name}
      {...props}
      {...dress(
        { ...looks, className, style },
        panel,
        "@container flex w-full min-w-0 flex-col overflow-clip text-start text-sm",
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-(--btn-line) py-2 ps-4 pe-2">
        <span className="flex min-w-24 flex-1 items-center gap-2.5">
          <FileTextIcon aria-hidden className="size-4 shrink-0 text-(--btn-muted)" />
          <span className="truncate font-medium" title={name}>
            {name}
          </span>
          {detail && <span className="hidden shrink-0 text-[0.8125rem] text-(--btn-muted) @lg:inline">{detail}</span>}
        </span>
        {now && (
          <span className="flex items-center">
            <Button
              {...small}
              icon={<MinusIcon />}
              aria-label={say.smaller}
              disabled={!size(-1)}
              onClick={() => setZoom(size(-1))}
            />
            <span role="status" className={cn("w-[5ch] text-center text-(--btn-muted)", fact)}>
              {zoom}%
            </span>
            <Button
              {...small}
              icon={<PlusIcon />}
              aria-label={say.larger}
              disabled={!size(1)}
              onClick={() => setZoom(size(1))}
            />
          </span>
        )}
        {(parts?.tools || href) && (
          <span className="flex items-center">
            {parts?.tools}
            {href && <Button {...small} href={href} icon={<DownloadIcon />} aria-label={say.download} />}
          </span>
        )}
      </header>
      {now ? (
        <div className="flex min-h-0" style={{ height }}>
          {side && (
            <div
              ref={strip}
              role="group"
              aria-label={say.pages}
              onKeyDown={(event) => rove(event)}
              className="relative hidden w-24 shrink-0 content-start gap-3 overflow-y-auto border-e border-(--btn-line) bg-(--btn-well) p-3 [scrollbar-width:thin] @md:grid"
            >
              {pages.map((each, index) => (
                <button
                  key={index}
                  type="button"
                  data-item={index + 1}
                  tabIndex={index === at ? 0 : -1}
                  aria-current={index === at || undefined}
                  aria-label={`${say.page} ${index + 1}`}
                  onClick={() => go(index)}
                  className={cn(
                    "group grid cursor-pointer justify-items-center gap-1 rounded-[min(0.375rem,var(--btn-corner))]",
                    line,
                  )}
                >
                  <span
                    aria-hidden
                    inert
                    className={cn(
                      "block w-full overflow-hidden rounded-[min(0.25rem,var(--btn-corner))] border bg-white text-black transition-[border-color] duration-150",
                      index === at ? "border-(--btn-tone)" : "border-(--btn-line) group-hover:border-(--btn-faint)",
                    )}
                    style={{ aspectRatio: ratio }}
                  >
                    {each.picture || each.content ? draw(each, "") : null}
                  </span>
                  <span
                    className={cn("text-[0.75rem]", fact, index === at ? "text-(--btn-text)" : "text-(--btn-muted)")}
                  >
                    {index + 1}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <div
              id={`${id}-page`}
              role="group"
              aria-label={`${say.page} ${at + 1} of ${pages.length}`}
              tabIndex={0}
              onKeyDown={keys}
              className="min-h-0 flex-1 overflow-auto bg-(--btn-soft) p-4 -outline-offset-2 outline-none [scrollbar-width:thin] focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-(--btn-muted)"
            >
              {parts?.swap?.(now, at) ?? (
                <div
                  data-page={at + 1}
                  className="relative mx-auto overflow-hidden rounded-[min(0.25rem,var(--btn-corner))] border border-(--btn-line) bg-white text-black"
                  style={{
                    aspectRatio: ratio,
                    width: `${(zoom / 100) * 24}rem`,
                    maxWidth: zoom > 100 ? undefined : "100%",
                  }}
                >
                  {draw(now, now.text || `${say.page} ${at + 1}`)}
                  {parts?.over?.(now, at)}
                </div>
              )}
            </div>
            {pages.length > 1 && (
              <div className="flex items-center justify-center gap-1 border-t border-(--btn-line) py-1.5">
                <Button
                  {...small}
                  icon={<ChevronLeftIcon className="rtl:-scale-x-100" />}
                  aria-label={say.before}
                  disabled={at === 0}
                  onClick={() => go(at - 1)}
                />
                <span role="status" className={cn("min-w-[7ch] text-center text-(--btn-muted)", fact)}>
                  <span className="sr-only">{say.page} </span>
                  {at + 1} / {pages.length}
                </span>
                <Button
                  {...small}
                  icon={<ChevronRightIcon className="rtl:-scale-x-100" />}
                  aria-label={say.next}
                  disabled={at === pages.length - 1}
                  onClick={() => go(at + 1)}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <p className="grid place-items-center px-4 text-center text-(--btn-muted)" style={{ height }}>
          {empty}
        </p>
      )}
    </section>
  );
}
