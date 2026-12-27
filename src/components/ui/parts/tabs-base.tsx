"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { fadeSideways, useEdges } from "@/hooks/use-edges";
import { cn } from "@/lib/cn";
import { look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { buttonColors, edged, line, lineInside, sizes, useStill } from "./button-parts";
import { readPace } from "./choice-parts";
import { fieldButton } from "./field-parts";
import { ChevronLeftIcon, ChevronRightIcon } from "./signs";
import type { TabItem, TabsBaseProps } from "./tabs-props";

const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const NO_ITEMS: readonly TabItem[] = [];
export type ReadTab = TabItem & { value: string };
export const readTabs = (items: TabsBaseProps["items"] = NO_ITEMS): ReadTab[] =>
  items.map((entry) =>
    typeof entry === "string" ? { label: entry, value: entry } : { ...entry, value: entry.value ?? entry.label },
  );

export function TabsBase({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "line",
  size = "medium",
  vertical = false,
  stretch = false,
  arrows = false,
  manual = false,
  keep = false,
  panelMotion = "slide",
  markSpeed = "normal",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  tabProps,
  under,
  after,
  end,
  scrolls = true,
  ...props
}: TabsBaseProps & {
  /** Adds to a tab, for tabs that can do more. */
  tabProps?: (tab: ReadTab, index: number) => HTMLAttributes<HTMLElement>;
  /** Shown under the tabs. Only for looks. */
  under?: ReactNode;
  /** Shown in a tab after its words. */
  after?: (tab: ReadTab) => ReactNode;
  /** Shown after the last tab. */
  end?: ReactNode;
  scrolls?: boolean;
}) {
  const own = useId();
  const base = id ?? own;
  const list = readTabs(items);
  const [kept, setKept] = useState(defaultValue);
  const asked = value ?? kept;
  const usable = list.filter((tab) => !tab.disabled);
  const active = list.find((tab) => tab.value === asked) ?? usable[0];
  const at = active?.value;
  const [reached, setReached] = useState<string | null>(null);
  const still = useStill(motion);
  const row = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const track = variant === "track";
  const slides = scrolls && !vertical;
  const { before, after: beyond, read } = useEdges(row, { size: 24, active: slides });
  const more = before > 0 || beyond > 0;
  const step = (way: 1 | -1) => {
    const box = row.current;
    if (box)
      box.scrollBy?.({
        left: box.clientWidth * 0.7 * way * (getComputedStyle(box).direction === "rtl" ? -1 : 1),
        behavior: still ? "auto" : "smooth",
      });
  };
  const underlined = variant === "line";

  const order = list.map((tab) => tab.value).join("\n");
  const last = useRef(at);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = at;
    if (from === at || from === undefined || at === undefined) return;
    const find = (name: string) => row.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(name)}"]`);
    const [old, now] = [find(from), find(at)];
    if (!now || still) return;
    if (old)
      now.querySelector("[data-mark]")?.animate(
        [
          {
            translate: `${old.offsetLeft - now.offsetLeft}px ${old.offsetTop - now.offsetTop}px`,
            width: `${old.offsetWidth}px`,
            height: underlined ? undefined : `${old.offsetHeight}px`,
          },
          { translate: "0", width: `${now.offsetWidth}px`, height: underlined ? undefined : `${now.offsetHeight}px` },
        ].map((frame) =>
          underlined
            ? vertical
              ? { translate: frame.translate }
              : { translate: frame.translate, width: frame.width }
            : frame,
        ),
        { duration: readPace(markSpeed) * 1.1, easing: SOFT },
      );
    if (panelMotion === "none") return;
    const names = order.split("\n");
    const way = names.indexOf(at) > names.indexOf(from) ? 1 : -1;
    const shift =
      panelMotion === "slide"
        ? vertical
          ? `0 ${way * 10}px`
          : `${way * 14 * (getComputedStyle(now).direction === "rtl" ? -1 : 1)}px 0`
        : "0 0";
    panels.current?.querySelector("[data-shown]")?.animate(
      [
        { opacity: 0, translate: shift },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 280, easing: SOFT },
    );
  }, [at, order, still, vertical, underlined, panelMotion, markSpeed]);

  // The one that is picked is never out of sight, and the page itself does not scroll for it.
  useEffect(() => {
    const box = row.current;
    const tab = at === undefined ? null : box?.querySelector<HTMLElement>(`[data-item="${CSS.escape(at)}"]`);
    if (!box || !tab || box.scrollWidth <= box.clientWidth) return;
    const [start, stop] = [tab.offsetLeft - 32, tab.offsetLeft + tab.offsetWidth + 32 - box.clientWidth];
    if (box.scrollLeft > start || box.scrollLeft < stop)
      box.scrollTo({ left: box.scrollLeft > start ? start : stop, behavior: still ? "auto" : "smooth" });
  }, [at, still]);

  const pick = (name: string) => {
    if (name === at) return;
    setKept(name);
    onValueChange?.(name);
  };
  const stop = manual && usable.some((tab) => tab.value === reached) ? reached : at;
  const shows = list.some((tab) => tab.content !== undefined);
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });

  return (
    <div
      {...props}
      {...attributes}
      id={base}
      className={cn(
        "min-w-0 text-(--btn-text)",
        sizes[size],
        vertical ? "flex items-start gap-6" : "w-full",
        className,
      )}
      style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style }}
    >
      <div
        className={cn(
          "relative flex min-w-0 max-w-full",
          vertical ? "shrink-0 flex-col" : "items-center",
          underlined && (vertical ? "border-s border-(--btn-line)" : "border-b border-(--btn-line)"),
          !stretch && track && "w-fit",
          stretch && "w-full",
        )}
      >
        {arrows && slides && more && <Go way={-1} off={before === 0} onGo={() => step(-1)} />}
        <div
          ref={row}
          onScroll={read}
          style={
            slides && more
              ? ({ "--fade-before": `${before}px`, "--fade-after": `${beyond}px` } as CSSProperties)
              : undefined
          }
          role="tablist"
          aria-label={label}
          aria-orientation={vertical ? "vertical" : undefined}
          onKeyDown={(event) => {
            // Along the tabs only. The other two arrows scroll the page.
            if (event.target !== document.activeElement || (vertical ? /Left|Right/ : /Up|Down/).test(event.key))
              return;
            const next = rove(event);
            if (!next) return;
            setReached(next);
            if (!manual) pick(next);
          }}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setReached(null)}
          className={cn(
            "relative flex max-w-full min-w-0",
            vertical
              ? "flex-col items-stretch"
              : cn(
                  "items-center",
                  scrolls && "overflow-x-auto overscroll-x-contain [scrollbar-width:none]",
                  slides && more && fadeSideways,
                ),
            stretch && "w-full",
            underlined
              ? vertical
                ? "-ms-px"
                : cn("-mb-px", !stretch && "gap-1")
              : track
                ? cn(
                    "gap-0.5 p-[2px]",
                    edged,
                    "[--fill:var(--btn-well)]",
                    vertical ? "rounded-[min(1rem,var(--btn-corner))]" : "rounded-(--btn-corner)",
                  )
                : "gap-1",
          )}
        >
          {under}
          {list.map((tab, index) => {
            const on = tab.value === at;
            const extra = tabProps?.(tab, index);
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                id={`${base}-tab-${tab.value}`}
                aria-selected={on}
                aria-controls={shows && (on || keep) ? `${base}-panel-${tab.value}` : undefined}
                data-item={tab.value}
                tabIndex={tab.value === stop ? 0 : -1}
                disabled={tab.disabled}
                onClick={() => pick(tab.value)}
                {...extra}
                className={cn(
                  "relative isolate inline-flex shrink-0 items-center gap-[0.5em] font-medium whitespace-nowrap transition-colors duration-200 select-none disabled:cursor-default disabled:opacity-45 [&_svg]:size-[1.15em] [&_svg]:shrink-0",
                  underlined
                    ? cn(
                        "h-(--btn) px-3",
                        vertical && "justify-start ps-4",
                        lineInside,
                        "rounded-[min(0.375rem,var(--btn-corner))]",
                      )
                    : cn(
                        "rounded-[max(2px,calc(var(--btn-corner)-3px))] px-[calc(var(--pad)*0.85)]",
                        track ? "h-[calc(var(--btn)-6px)]" : "h-[calc(var(--btn)-4px)]",
                        track ? lineInside : line,
                        vertical && "justify-start rounded-[min(0.8125rem,var(--btn-corner))]",
                      ),
                  stretch && "min-w-0 flex-1 justify-center",
                  on ? "text-(--btn-tone)" : "text-(--btn-muted) hover:text-(--btn-tone)",
                  extra?.className,
                )}
              >
                <span
                  data-mark=""
                  aria-hidden
                  className={cn(
                    "absolute -z-1",
                    !on && "hidden",
                    underlined
                      ? cn(
                          "rounded-full bg-(--btn-tone)",
                          vertical ? "inset-y-2 start-0 w-[1.5px]" : "bottom-0 left-0 h-[1.5px] w-full",
                        )
                      : cn(
                          "top-0 left-0 size-full rounded-[inherit]",
                          track ? cn(edged, "[--fill:var(--btn-shell)]") : "bg-(--btn-soft-hover)",
                        ),
                  )}
                />
                {tab.icon && (
                  <span aria-hidden className="flex">
                    {tab.icon}
                  </span>
                )}
                <span className="truncate">{tab.label}</span>
                {tab.detail !== undefined && (
                  <span className="rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-soft) px-[0.4em] font-mono text-[0.8em] leading-[1.55] font-normal tabular-nums opacity-80">
                    {tab.detail}
                  </span>
                )}
                {after?.(tab)}
              </button>
            );
          })}
        </div>
        {arrows && slides && more && <Go way={1} off={beyond === 0} onGo={() => step(1)} />}
        {end}
      </div>
      {shows && (
        <div ref={panels} className={cn("min-w-0", vertical ? "flex-1" : "pt-4")}>
          {(keep ? list : active ? [active] : []).map((tab) => (
            <div
              key={tab.value}
              role="tabpanel"
              id={`${base}-panel-${tab.value}`}
              aria-labelledby={`${base}-tab-${tab.value}`}
              data-shown={tab.value === at || undefined}
              hidden={tab.value !== at}
              tabIndex={0}
              className={cn(line, "rounded-[min(0.375rem,var(--btn-corner))]", tab.value !== at && "hidden")}
            >
              {tab.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** For the pointer only. The arrow keys go from tab to tab, which brings each into sight. */
const Go = ({ way, off, onGo }: { way: 1 | -1; off: boolean; onGo: () => void }) => {
  const Icon = way === 1 ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden
      disabled={off}
      onClick={onGo}
      className={cn(
        fieldButton,
        "mx-0! transition-[background-color,color,opacity] disabled:opacity-35",
        way === 1 ? "ms-1!" : "me-1!",
      )}
    >
      <Icon className="size-4 rtl:-scale-x-100" />
    </button>
  );
};
