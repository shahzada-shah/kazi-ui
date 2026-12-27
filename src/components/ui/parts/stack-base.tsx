"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { SOFT, useStill } from "./button-parts";
import { DialogBase } from "./dialog-base";
import type { DialogBaseProps } from "./dialog-props";
import { focusFirst } from "./popup";
import { ArrowLeftIcon } from "./signs";

/** What a view can do. */
export type DialogStackMoves = {
  /** Lays another view on top. */
  open: (id: string) => void;
  /** Takes the top one away. On the first one it closes the dialog. */
  back: () => void;
  /** Closes the whole dialog. */
  close: () => void;
};
type Drawn = ReactNode | ((moves: DialogStackMoves) => ReactNode);
export type DialogStackView = {
  id: string;
  title: string;
  description?: ReactNode;
  content?: Drawn;
  /** The buttons at the bottom while it is on top. */
  actions?: Drawn;
};
export type StackBaseProps = Omit<
  DialogBaseProps,
  "title" | "description" | "children" | "actions" | "placement" | "smooth" | "locked"
> & {
  /** Every view there is. The first one is the one it opens with. */
  views?: readonly DialogStackView[];
  /** What the button that goes back is called. */
  backLabel?: string;
  /** Runs when a view is laid on top or taken away, with all that are open. */
  onPathChange?: (path: readonly string[]) => void;
};

const NONE: readonly DialogStackView[] = [];

export function StackBase({
  views = NONE,
  backLabel = "Back",
  onPathChange,
  open: given,
  defaultOpen = false,
  onOpenChange,
  crumbs,
  wrap,
  ...props
}: StackBaseProps & {
  /** Takes the place of the button that goes back. */
  crumbs?: (path: readonly DialogStackView[], go: (depth: number) => void) => ReactNode;
  /** Draws something around the view on top. */
  wrap?: (view: ReactNode, back: (() => void) | undefined) => ReactNode;
}) {
  const [kept, setKept] = useState(defaultOpen);
  const open = given ?? kept;
  const [path, setPath] = useState<readonly string[]>([]);
  const all = [views[0], ...path.map((id) => views.find((view) => view.id === id))].filter(
    (view) => view !== undefined,
  );
  const top = all[all.length - 1];
  const depth = all.length;
  const box = useRef<HTMLDivElement>(null);
  const last = useRef(depth);
  const still = useStill(props.motion) || props.enterMotion === "none";

  const go = (next: readonly string[]) => {
    setPath(next);
    onPathChange?.([views[0]?.id ?? "", ...next]);
  };
  const change = (next: boolean) => {
    setKept(next);
    onOpenChange?.(next);
  };
  const back = () => (path.length ? go(path.slice(0, -1)) : change(false));
  const moves: DialogStackMoves = {
    open: (id) => {
      document.activeElement?.setAttribute("data-from", "");
      go([...path, id]);
    },
    back,
    close: () => change(false),
  };
  const fill = (inside: Drawn) => (typeof inside === "function" ? inside(moves) : inside);

  // It starts over the next time, once it is out of sight.
  useEffect(() => {
    if (open || !path.length) return;
    const timer = setTimeout(() => setPath([]), 500);
    return () => clearTimeout(timer);
  }, [open, path.length]);

  useLayoutEffect(() => {
    const before = last.current;
    last.current = depth;
    const view = box.current?.querySelector<HTMLElement>("[data-view]:not([hidden])");
    if (before === depth || !view || !open) return;
    const deeper = depth > before;
    if (deeper)
      focusFirst(
        view.querySelector(
          "a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex='0']",
        )
          ? view
          : (box.current?.closest("dialog")?.querySelector<HTMLElement>("[data-back]") ?? null),
      );
    else {
      // Back to what opened the view that is gone.
      const from = box.current
        ?.closest("dialog")
        ?.querySelector<HTMLElement>(`[data-view="${CSS.escape(view.dataset.view!)}"] [data-from]`);
      from?.removeAttribute("data-from");
      focusFirst(from ?? view);
    }
    if (still) return;
    const way = (deeper ? 1 : -1) * (getComputedStyle(view).direction === "rtl" ? -1 : 1);
    view.animate(
      [
        { opacity: 0, translate: `${way * 20}px 0` },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 300, easing: SOFT },
    );
  }, [depth, open, still]);

  return (
    <DialogBase
      {...props}
      smooth
      open={open}
      onOpenChange={change}
      title={top?.title}
      description={top?.description}
      actions={fill(top?.actions)}
      onEscape={() => {
        if (!path.length) return false;
        back();
        return true;
      }}
      lead={
        depth > 1 && !crumbs ? (
          <Button
            data-back=""
            size="small"
            variant="quiet"
            icon={<ArrowLeftIcon className="rtl:-scale-x-100" />}
            aria-label={`${backLabel}: ${all[depth - 2]!.title}`}
            onClick={back}
            className="-ms-2 -mt-0.5"
          />
        ) : undefined
      }
      above={crumbs?.(all, (to) => go(path.slice(0, to)))}
      top={() => (
        <div aria-hidden className="-mb-1 px-1">
          {/* The edges of the views underneath, each a little narrower than the one on it. */}
          {all.slice(0, -1).map((view, index) => (
            <div
              key={`${index}-${view.id}`}
              className={cn(
                "mt-1 h-1.5 rounded-t-[min(0.625rem,var(--btn-corner))] border border-b-0 border-(--btn-line) bg-(--btn-well)",
                !still &&
                  "transition-[height,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:mt-0 starting:h-0",
              )}
              style={{ marginInline: `${(depth - 1 - index) * 0.625}rem` }}
            />
          ))}
        </div>
      )}
    >
      <div ref={box}>
        {all.map((view, index) => {
          const on = index === depth - 1;
          // Those underneath keep what was typed in them.
          return (
            <div key={`${index}-${view.id}`} data-view={view.id} hidden={!on}>
              {on && wrap ? wrap(fill(view.content), index > 0 ? back : undefined) : fill(view.content)}
            </div>
          );
        })}
      </div>
    </DialogBase>
  );
}
