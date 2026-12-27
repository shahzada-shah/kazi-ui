"use client";

import { Fragment, useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { useFloating } from "@/hooks/use-floating";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { fact, Spinner, useStill } from "./button-parts";
import { popupShape } from "./popup";
import { dress } from "./dress";

export type Suggestion = {
  label: string;
  /** What it stands for. Left out, it is the label. */
  value?: string;
  /** A few quiet words after it. */
  hint?: ReactNode;
  /** Shown before it, such as an Avatar. */
  icon?: ReactNode;
  disabled?: boolean;
  /** The heading it stands under. Rows of one group come after each other. */
  group?: string;
};

export const placeOf = (id: string, index: number) => `${id}-${index}`;

/** The keys of a list that a field drives. It says yes when it took one. */
export function suggestKeys(
  event: KeyboardEvent,
  {
    count,
    at,
    go,
    pick,
    close,
  }: { count: number; at: number; go: (index: number) => void; pick: (index: number) => void; close: () => void },
) {
  const act = {
    ArrowDown: () => go((at + 1) % count),
    ArrowUp: () => go((at - 1 + count) % count),
    Enter: () => pick(Math.max(0, at)),
    Tab: event.shiftKey || at < 0 ? undefined : () => pick(at),
    Escape: close,
  }[event.key];
  if (!act || (count === 0 && event.key !== "Escape") || event.nativeEvent.isComposing) return false;
  event.preventDefault();
  // Escape closes only the list, not the dialog around it.
  event.stopPropagation();
  act();
  return true;
}

/** A list of suggestions at a spot. The focus stays in the field it belongs to. */
export function SuggestList({
  id,
  label,
  items,
  at,
  onAt,
  onPick,
  onClose,
  from,
  empty,
  busy = false,
  looks,
}: {
  id: string;
  label: string;
  items: readonly Suggestion[];
  at: number;
  onAt: (index: number) => void;
  onPick: (index: number) => void;
  onClose: () => void;
  from: () => DOMRect | undefined;
  /** Shown when nothing fits. Left out, the list goes. */ empty?: ReactNode;
  busy?: boolean;
  looks: Look;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const still = useStill(looks.motion);
  useFloating(panel, true, { from, gap: 6, onLost: onClose });
  useEffect(() => {
    panel.current?.querySelector(`[id="${placeOf(id, at)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [id, at]);
  return (
    <div
      ref={panel}
      popover="manual"
      onPointerDown={(event) => event.preventDefault()}
      {...dress(looks, popupShape(still), "w-max max-w-[min(20rem,calc(100vw-1rem))] min-w-52 p-1")}
    >
      <div id={id} role="listbox" aria-label={label}>
        {items.map((item, index) => (
          <Fragment key={item.value ?? item.label}>
            {item.group && item.group !== items[index - 1]?.group && (
              <p role="presentation" className={cn("px-2.5 pt-2 pb-1 text-(--btn-muted)", fact, "text-[0.6875rem]")}>
                {item.group}
              </p>
            )}
            <div
              id={placeOf(id, index)}
              role="option"
              aria-selected={index === at}
              aria-disabled={item.disabled || undefined}
              onPointerMove={() => index !== at && onAt(index)}
              onClick={() => !item.disabled && onPick(index)}
              className={cn(
                "flex min-h-8 cursor-pointer items-center gap-2.5 rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-1.5 [&_svg]:size-4 [&_svg]:shrink-0",
                index === at && "bg-(--btn-soft)",
                item.disabled && "cursor-default opacity-50",
              )}
            >
              {item.icon && (
                <span aria-hidden className="flex shrink-0 text-(--btn-muted)">
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 truncate">{item.label}</span>
              {item.hint && (
                <span className="ms-auto min-w-0 truncate ps-3 text-[0.8125rem] text-(--btn-muted)">{item.hint}</span>
              )}
            </div>
          </Fragment>
        ))}
      </div>
      {items.length === 0 && (
        <p className="flex items-center gap-2.5 px-2.5 py-1.5 text-(--btn-muted)">
          {busy ? (
            <>
              <Spinner /> Loading
            </>
          ) : (
            empty
          )}
        </p>
      )}
    </div>
  );
}
