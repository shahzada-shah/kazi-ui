"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "./button";
import { Kbd } from "./kbd";
import { join } from "./parts/field-parts";
import { line, Swap, useStill } from "./parts/button-parts";
import { Go, type NavItem } from "./parts/nav-parts";
import { Reveal } from "./parts/reveal";
import { CloseIcon, MenuIcon, SearchIcon } from "./parts/signs";
import { dress } from "./parts/dress";

export type NavbarItem = NavItem & {
  /** Something of your own in its place, such as a Mega Menu. */
  content?: ReactNode;
};

export type NavbarProps = Omit<ComponentProps<"header">, "children"> &
  Look & {
    /** Whose page it is: a logo or a name, most often a link home. */
    logo?: ReactNode;
    /** The places it leads to. On a small screen they move into a menu. */
    items?: readonly NavbarItem[];
    /** Something to press at the end, such as a Button. */
    actions?: ReactNode;
    /** A line under it, a bar that stands on its own, one as wide as what is in it, with round ends, or nothing. */
    variant?: "line" | "card" | "floating" | "plain";
    /** Stays at the top. The line, and a surface under it, only come once something has moved below it. */
    sticky?: boolean;
    /** One line of news over it. It moves away with the page. */
    announcement?: ReactNode;
    /** What that line is, for screen readers. */
    announcementLabel?: string;
    /** A place for a search field, before the actions. On a phone it is left out. */
    search?: ReactNode;
    /** Adds a button that opens your search, such as a Command Palette. On a phone it is only its icon. */
    onSearch?: () => void;
    /** What that button says. */
    searchLabel?: string;
    /** The keys that do the same, such as `⌘K`. */
    searchKeys?: string;
    /** Where the links stand. */
    align?: "start" | "center" | "end";
    /** What the links lead through, for screen readers. */
    label?: string;
    /** What the button for the menu is called. */
    menuLabel?: string;
  };

const variants = {
  line: "border-b border-(--btn-line)",
  card: "rounded-[min(1rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel)",
  floating:
    "rounded-[min(1.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) md:mx-auto md:w-fit md:max-w-full",
  plain: "",
};

export function Navbar({
  logo,
  items = [],
  actions,
  variant = "line",
  sticky = false,
  announcement,
  announcementLabel = "News",
  search,
  onSearch,
  searchLabel = "Search",
  searchKeys,
  align = "start",
  label = "Main",
  menuLabel = "Menu",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ref,
  ...props
}: NavbarProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const still = useStill(motion);
  const button = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (!sticky) return;
    // It has let go of its place once the mark before it has moved on. This also holds in a box that scrolls.
    const read = () =>
      bar.current &&
      mark.current &&
      setMoved(bar.current.getBoundingClientRect().top - mark.current.getBoundingClientRect().top > 1);
    read();
    window.addEventListener("scroll", read, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", read, { capture: true });
  }, [sticky]);
  const looks = { accent, theme, motion, corners };
  const link = (item: NavbarItem, wide: boolean) =>
    item.content ?? (
      <Go
        item={item}
        className={cn(
          "inline-flex items-center gap-2 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-1.5 text-(--btn-muted) no-underline transition-colors duration-150 [&_svg]:size-4",
          item.href && "hover:bg-(--btn-soft) hover:text-(--btn-tone)",
          item.current && "font-medium text-(--btn-tone)",
          !wide && "flex w-full py-2.5 text-[0.9375rem]",
          !wide && item.current && "bg-(--btn-soft)",
          line,
        )}
      />
    );
  // A menu that is open on a wide screen would only be in the way.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 48rem)");
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [open]);
  const header = (
    <header
      {...props}
      ref={join(bar, ref)}
      data-moved={moved || undefined}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key !== "Escape" || !open || event.defaultPrevented) return;
        setOpen(false);
        button.current?.querySelector("button")?.focus();
      }}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-sm",
        variants[variant],
        sticky &&
          cn(
            "sticky z-40 transition-[background-color,border-color] duration-200",
            variant === "line" || variant === "plain" ? "top-0" : "top-3",
            variant === "line" && !moved && "border-transparent",
            moved && "bg-(--btn-panel)",
            moved && variant === "plain" && "border-b border-(--btn-line)",
          ),
      )}
    >
      <div className={cn("flex items-center gap-4", variant === "floating" ? "min-h-12 ps-5 pe-2" : "min-h-14 px-4")}>
        {logo && <div className="flex shrink-0 items-center font-semibold tracking-[-0.01em]">{logo}</div>}
        {items.length > 0 && (
          <nav
            aria-label={label}
            className={cn(
              "hidden min-w-fit flex-1 md:flex",
              { start: "justify-start", center: "justify-center", end: "justify-end" }[align],
            )}
          >
            <ul role="list" className="flex list-none items-center gap-0.5">
              {items.map((item, index) => (
                <li key={index}>{link(item, true)}</li>
              ))}
            </ul>
          </nav>
        )}
        <div className="ms-auto flex min-w-0 items-center gap-1.5 [&>*:not([data-search])]:shrink-0">
          {search && (
            <div data-search="" className="hidden w-52 min-w-24 sm:block">
              {search}
            </div>
          )}
          {onSearch && (
            <>
              <button
                type="button"
                data-search=""
                onClick={onSearch}
                className={cn(
                  "hidden h-8 min-w-8 cursor-pointer items-center gap-2 rounded-[min(0.625rem,var(--btn-corner))] border border-(--btn-line) ps-2.5 pe-1.5 text-[0.8125rem] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone) sm:inline-flex",
                  variant === "floating" && "rounded-(--btn-corner)",
                  line,
                )}
              >
                <SearchIcon className="size-3.5 shrink-0" />
                {/* With little room the words go to a second line, which is out of sight. The icon and the keys stay. */}
                <span className="flex h-5 w-22 min-w-0 shrink flex-wrap overflow-hidden text-start leading-5">
                  <span className="h-5" />
                  <span className="whitespace-nowrap">{searchLabel}</span>
                </span>
                {searchKeys && <Kbd {...looks} keys={searchKeys} />}
              </button>
              <span className="sm:hidden">
                <Button
                  {...looks}
                  size="small"
                  variant="quiet"
                  icon={<SearchIcon />}
                  aria-label={searchLabel}
                  onClick={onSearch}
                />
              </span>
            </>
          )}
          {actions}
          {items.length > 0 && (
            <span ref={button} className="md:hidden">
              <Button
                size="small"
                variant="quiet"
                icon={<Swap on={open} still={still} off={<MenuIcon />} over={<CloseIcon />} />}
                aria-label={menuLabel}
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen(!open)}
              />
            </span>
          )}
        </div>
      </div>
      {items.length > 0 && (
        <Reveal id={id} open={open} still={still} className="md:hidden">
          <nav aria-label={label} className="border-t border-(--btn-line) p-2">
            <ul role="list" className="grid list-none gap-0.5">
              {items.map((item, index) => (
                <li key={index}>{link(item, false)}</li>
              ))}
            </ul>
          </nav>
        </Reveal>
      )}
    </header>
  );
  if (!sticky && !announcement) return header;
  return (
    <>
      {announcement && (
        <aside
          aria-label={announcementLabel}
          {...dress(
            looks,
            "flex w-full min-w-0 items-center justify-center gap-2 border-b border-(--btn-line) px-4 py-2 text-center text-[0.8125rem] leading-5",
          )}
        >
          {announcement}
        </aside>
      )}
      {sticky && <span data-kazi="" ref={mark} aria-hidden className="block h-0" />}
      {header}
    </>
  );
}
