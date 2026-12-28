"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useFadeAway } from "@/hooks/use-fade-away";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { zoomOf } from "@/lib/scale";
import { Button } from "../button";
import { edged, lineInside, useStill } from "./button-parts";
import { MenuRow, useMenuKeys, type MenuItem } from "./menu-parts";
import { focusFirst, popupShape, usePopup } from "./popup";
import { readKeys } from "./shortcuts";
import { CloseIcon } from "./signs";
import { dress } from "./dress";

export type RadialItem = Omit<MenuItem, "href">;

export type RadialBaseProps<Item extends RadialItem = RadialItem> = Look & {
  /** What can be done, up to nine. The first is at the top. */
  items?: readonly Item[];
  /** What opens it: one element that can be pressed, such as a Button. */
  children?: ReactElement;
  /** Keys that open it from anywhere on the page, such as `Alt+Q`. */
  shortcut?: string;
  /** In a circle, or as a list. Left out, it is a list for the keyboard and for people who prefer less motion. */
  layout?: "auto" | "circle" | "list";
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** What it is for, for screen readers. */
  label?: string;
  /** Your own classes for the menu. */
  className?: string;
  /** Styles of your own, on the outer element. */
  style?: CSSProperties;
};

const FAR = 78;

/** Things to do around the spot that was pressed. Arrow keys go around, a number picks one, and Escape closes it. */
export function RadialBase<Item extends RadialItem>({
  items = [],
  children,
  shortcut,
  layout = "auto",
  onOpenChange,
  label = "Actions",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  from = -90,
  choose,
  back,
  mark,
}: RadialBaseProps<Item> & {
  /** Where the first one is, in degrees. */
  from?: number;
  /** Runs in place of the action. When it says yes, the menu stays. */
  choose?: (item: Item) => boolean;
  /** The way back, in the middle. */
  back?: { label: string; onPress: () => void };
  /** A sign on one that leads further. */
  mark?: (item: Item) => ReactNode;
}) {
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const anchor = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<"circle" | "list" | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0 });
  const go = useMenuKeys();
  const nine = items.slice(0, 9);

  const set = (next: typeof open) => {
    setOpen(next);
    setAt(null);
    onOpenChange?.(next !== null);
  };
  const show = (from: HTMLElement | null, byKey: boolean) => {
    const edge = FAR + 44;
    const inside = (middle: number, room: number) => Math.max(edge, Math.min(middle, room - edge));
    if (from) {
      const [box, scale] = [from.getBoundingClientRect(), zoomOf(from)];
      setSpot({
        x: inside((box.left + box.width / 2) / scale, window.innerWidth / scale),
        y: inside((box.top + box.height / 2) / scale, window.innerHeight / scale),
      });
    }
    set(layout === "auto" ? (still || byKey ? "list" : "circle") : layout);
  };
  const close = () => {
    set(null);
    focusFirst(anchor.current);
  };
  useFadeAway(list, open === "list");
  useFadeAway(ring, open === "circle");
  usePopup(anchor, list, { open: open === "list", onClose: () => set(null), gap: 6 });

  const flip = useRef(() => {});
  useEffect(() => void (flip.current = () => (open ? close() : show(anchor.current, true))));
  useEffect(() => {
    if (!shortcut) return;
    const press = (event: globalThis.KeyboardEvent) => {
      if (readKeys(event) !== shortcut) return;
      event.preventDefault();
      flip.current();
    };
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [shortcut]);

  // The focus goes in with it, and again when it shows other actions.
  const names = nine.map((item) => item.label).join();
  useEffect(() => {
    const panel = open === "circle" ? ring.current : open === "list" ? list.current : null;
    panel?.showPopover?.();
    panel?.querySelector<HTMLElement>("[data-item]")?.focus({ preventScroll: true });
  }, [open, names]);
  useEffect(() => {
    if (open !== "circle") return;
    const away = (event: Event) => {
      const target = event.target as Node;
      if (!ring.current?.contains(target) && !anchor.current?.contains(target)) set(null);
    };
    const gone = () => set(null);
    document.addEventListener("pointerdown", away, true);
    window.addEventListener("resize", gone);
    window.addEventListener("scroll", gone, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      window.removeEventListener("resize", gone);
      window.removeEventListener("scroll", gone, true);
    };
    // Only what opens and closes it matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const run = (item: Item) => {
    if (item.disabled || choose?.(item)) return;
    close();
    item.onSelect?.();
  };
  function keys(event: KeyboardEvent<HTMLElement>) {
    event.stopPropagation();
    const number = Number(event.key);
    if (event.key === "Escape") {
      event.preventDefault();
      if (back) back.onPress();
      else close();
    } else if (event.key === "Tab") set(null);
    else if (number >= 1 && nine[number - 1]) {
      event.preventDefault();
      run(nine[number - 1]);
    } else if (open === "list") go(event);
    else rove(event);
  }

  const trigger = (
    isValidElement(children) ? (
      children
    ) : (
      <Button {...looks} variant="soft">
        {label}
      </Button>
    )
  ) as ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;
  const named = at === null ? undefined : nine[at];
  return (
    <>
      <span data-kazi="" ref={anchor} className="inline-flex max-w-full align-middle">
        {cloneElement(trigger, {
          "aria-haspopup": "menu",
          "aria-expanded": open !== null,
          "aria-controls": open ? id : undefined,
          onClick(event: MouseEvent<HTMLElement>) {
            trigger.props.onClick?.(event);
            if (event.defaultPrevented) return;
            if (open) set(null);
            else show(event.currentTarget, event.detail === 0);
          },
        } as object)}
      </span>
      {open === "list" && (
        <div
          ref={list}
          id={id}
          popover="manual"
          role="menu"
          aria-label={label}
          onKeyDown={keys}
          {...dress({ ...looks, className, style }, popupShape(still), "min-w-48 p-1")}
        >
          {back && <MenuRow item={{ label: back.label }} index={-1} onPress={back.onPress} />}
          {nine.map((item, index) => (
            <MenuRow
              key={item.label}
              item={item}
              index={index}
              onPress={() => run(item)}
              end={
                <>
                  {mark?.(item)}
                  <span aria-hidden className="ps-3 font-mono text-[0.75rem] text-(--btn-muted)">
                    {index + 1}
                  </span>
                </>
              }
            />
          ))}
        </div>
      )}
      {open === "circle" && (
        <div
          ref={ring}
          id={id}
          popover="manual"
          role="menu"
          aria-label={label}
          onKeyDown={keys}
          onPointerLeave={() => setAt(null)}
          {...dress(
            { ...looks, className, style: { left: spot.x, top: spot.y, ...style } },
            "fixed inset-auto m-0! size-62 -translate-x-1/2 -translate-y-1/2 overflow-visible rounded-full p-0! text-sm outline-none",
            edged,
            "[--fill:var(--btn-float)]",
            !still &&
              "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:scale-90 starting:opacity-0",
          )}
        >
          {nine.map((item, index) => {
            const turn = ((from + (index * 360) / nine.length) * Math.PI) / 180;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-label={item.label}
                aria-disabled={item.disabled || undefined}
                data-item={item.disabled ? undefined : index}
                onClick={() => run(item)}
                onFocus={() => setAt(index)}
                onPointerEnter={() => setAt(index)}
                className={cn(
                  "absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full transition-colors duration-150 hover:bg-(--btn-soft) focus:bg-(--btn-soft-hover) [&_svg]:size-4.5",
                  item.danger ? "text-(--btn-red)" : "text-(--btn-tone)",
                  item.disabled && "cursor-default opacity-45 hover:bg-transparent",
                  lineInside,
                )}
                style={{
                  left: `calc(50% + ${(Math.cos(turn) * FAR).toFixed(2)}px)`,
                  top: `calc(50% + ${(Math.sin(turn) * FAR).toFixed(2)}px)`,
                }}
              >
                {item.icon ?? <span className="font-mono text-[0.8125rem]">{index + 1}</span>}
                {mark?.(item)}
              </button>
            );
          })}
          <div className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full border border-(--btn-line) text-center">
            {named ? (
              <span
                aria-hidden
                className="grid max-w-full justify-items-center gap-0.5 px-1.5 text-[0.75rem] leading-tight font-medium"
              >
                <span className="line-clamp-2 text-balance">{named.label}</span>
                <span className="font-mono text-[0.6875rem] font-normal text-(--btn-muted)">{(at ?? 0) + 1}</span>
              </span>
            ) : (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-label={back?.label ?? "Close"}
                onClick={() => (back ? back.onPress() : close())}
                className="grid size-full cursor-pointer place-items-center rounded-full text-(--btn-muted) outline-none hover:text-(--btn-tone)"
              >
                <CloseIcon size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
