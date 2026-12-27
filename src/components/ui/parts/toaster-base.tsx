"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { look, type Look } from "@/lib/look";
import { Button } from "../button";
import { CloseButton } from "../close-button";
import { buttonColors, edged, Spinner, useStill } from "./button-parts";
import { store, type Entry, type ToastTone } from "./toast-store";

export type ToasterBaseProps = Omit<ComponentProps<"section">, "children"> &
  Look & {
    /** Where they come in. On a phone they take the full width. */
    place?: "top-start" | "top" | "top-end" | "bottom-start" | "bottom" | "bottom-end";
    /** How many show at once. The rest wait behind them. */
    max?: number;
    /** Puts them on a pile that opens under the pointer. Turn it off to have them under each other. */
    pile?: boolean;
    /** How many seconds a message stays, if it does not say so itself. One with a button stays three more. */
    seconds?: number;
    /** How a message comes in: from the edge, as a fade, or at once. */
    enterMotion?: "slide" | "fade" | "none";
    /** What this part of the page is called, for screen readers. */
    label?: string;
    /** What the cross is called, for screen readers. */
    closeLabel?: string;
  };

const GAP = 10;
const OUT = 200;
const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function ToasterBase({
  place = "bottom-end",
  max = 3,
  pile = true,
  seconds = 5,
  enterMotion = "slide",
  label = "Messages",
  closeLabel = "Close",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  ...props
}: ToasterBaseProps) {
  const entries = useSyncExternalStore(store.subscribe, store.read, store.readOnServer);
  const [over, setOver] = useState(false);
  const [away, setAway] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const panel = useRef<HTMLOListElement>(null);
  const before = useRef<HTMLElement | null>(null);
  const raised = useRef(false);
  const kind = useStill(motion) ? "none" : enterMotion;
  const top = place.startsWith("top");
  const staying = entries.filter((entry) => !entry.leaving);
  const open = !pile || over;
  const { style: accented, ...attributes } = look({ accent, theme, motion, corners });

  // Nobody misses one while they look at another tab.
  useEffect(() => {
    const look = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, []);

  // Above everything, a dialog that opened later included.
  const newest = entries[0]?.id;
  useLayoutEffect(() => {
    const list = panel.current;
    if (!list || (raised.current && list.contains(document.activeElement))) return;
    if (raised.current) list.hidePopover?.();
    raised.current = newest !== undefined;
    if (raised.current) list.showPopover?.();
  }, [newest]);

  // When the last one goes, the keyboard is back where it was.
  const any = staying.length > 0;
  useEffect(() => {
    if (any) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- The pointer cannot leave what is gone.
    setOver(false);
    if (panel.current?.contains(document.activeElement)) before.current?.focus?.({ preventScroll: true });
  }, [any]);

  const height = (entry?: Entry) => (entry && heights[entry.id]) || 60;
  const front = height(staying[0]);
  const shown = staying.slice(0, max);
  const total = open ? shown.reduce((sum, entry) => sum + height(entry) + GAP, -GAP) : front + (shown.length - 1) * 9;
  const said = staying[0];

  return (
    <section
      {...props}
      {...attributes}
      aria-label={label}
      style={{ ...buttonColors(Boolean(theme), Boolean(accent)), ...accented, ...style }}
      className={cn("contents text-(--btn-text)", className)}
    >
      {/* Read out from here, since these two are always in the page. */}
      <div aria-live="polite" aria-atomic className="sr-only">
        {said && said.tone !== "danger" && <Words entry={said} />}
      </div>
      <div aria-live="assertive" aria-atomic className="sr-only">
        {said && said.tone === "danger" && <Words entry={said} />}
      </div>
      <ol
        ref={panel}
        popover="manual"
        onPointerEnter={(event) => event.pointerType !== "touch" && setOver(true)}
        onPointerLeave={(event) => event.pointerType !== "touch" && setOver(false)}
        onFocus={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            before.current = event.relatedTarget as HTMLElement | null;
          if ((event.target as Element).matches(":focus-visible")) setOver(true);
        }}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOver(false)}
        className={cn(
          "fixed m-0! hidden w-[min(22.5rem,calc(100vw-2rem))] list-none overflow-visible border-0 bg-transparent p-0! text-inherit open:block",
          top
            ? "inset-[max(1rem,env(safe-area-inset-top))_auto_auto_auto]"
            : "inset-[auto_auto_max(1rem,env(safe-area-inset-bottom))_auto]",
          place.endsWith("start") ? "start-4" : place.endsWith("end") ? "end-4" : "left-1/2 -translate-x-1/2",
          kind !== "none" && "transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        )}
        style={{ height: Math.max(total, 0) }}
      >
        {entries.map((entry, index) => {
          // One that leaves does so from the place it had.
          const at = entries.slice(0, index).filter((each) => !each.leaving).length;
          return (
            <Message
              key={entry.id}
              entry={entry}
              at={at}
              shown={at < max}
              top={top}
              kind={kind}
              closeLabel={closeLabel}
              running={!over && !away}
              seconds={seconds}
              // On a pile, each one behind is a little smaller and looks out by a few pixels.
              rest={
                open
                  ? { y: staying.slice(0, at).reduce((sum, each) => sum + height(each) + GAP, 0), scale: 1 }
                  : { y: Math.min(at, max) * 9, scale: 1 - Math.min(at, max) * 0.045, height: at ? front : undefined }
              }
              onHeight={(next) => setHeights((all) => (all[entry.id] === next ? all : { ...all, [entry.id]: next }))}
            />
          );
        })}
      </ol>
    </section>
  );
}

const Words = ({ entry: { title, detail } }: { entry: Entry }) => (
  <>
    {title} {detail}
  </>
);

/** The surface of a message. */
export const toastShape = cn(edged, "rounded-[min(1rem,var(--btn-corner))] [--fill:var(--btn-shell)]");

/** What a message says: its sign on a small tile, the words, and at most one button. */
export function ToastFace({
  title,
  detail,
  tone = "neutral",
  icon,
  sign,
  action,
  onClose,
  closeLabel,
}: {
  title: ReactNode;
  detail?: ReactNode;
  tone?: ToastTone;
  icon?: ReactNode;
  sign?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}) {
  const front = sign ?? icon ?? (tone !== "neutral" && <Sign tone={tone} />);
  return (
    <div className="flex items-center gap-3 p-2.5 text-sm">
      {front && (
        <span
          aria-hidden
          className={cn(
            "flex size-9 shrink-0 items-center justify-center self-start text-base",
            !icon && cn(edged, "rounded-[min(0.625rem,var(--btn-corner))] [--fill:var(--btn-panel)]"),
            tones[tone],
          )}
        >
          {front}
        </span>
      )}
      <div className={cn("min-w-0 flex-1", !front && "ps-2 py-1.5")}>
        <p className="leading-5 font-medium tracking-[-0.005em] text-pretty">{title}</p>
        {detail && <p className="text-[0.8125rem] leading-[1.15rem] text-pretty text-(--btn-muted)">{detail}</p>}
      </div>
      {action}
      <CloseButton size="small" variant="quiet" label={closeLabel} onClose={onClose} className="-ms-1.5" />
    </div>
  );
}

type Rest = { y: number; scale: number; height?: number };

function Message({
  entry,
  at,
  shown,
  top,
  kind,
  closeLabel,
  running,
  seconds,
  rest,
  onHeight,
}: {
  entry: Entry;
  at: number;
  shown: boolean;
  top: boolean;
  kind: "slide" | "fade" | "none";
  closeLabel: string;
  running: boolean;
  seconds: number;
  rest: Rest;
  onHeight: (height: number) => void;
}) {
  const { id, title, detail, tone = "neutral", icon, action, busy, leaving, version, sign } = entry;
  const element = useRef<HTMLLIElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; at: number; from: number } | null>(null);
  const { y, scale, height } = rest;
  const way = top ? 1 : -1;

  const report = useRef(onHeight);
  useEffect(() => void (report.current = onHeight));
  useLayoutEffect(() => {
    const box = inner.current;
    if (!box) return;
    report.current(box.offsetHeight);
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(() => report.current(box.offsetHeight));
    watch.observe(box);
    return () => watch.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (kind !== "none")
      element.current?.animate(
        [
          { opacity: 0, transform: kind === "slide" ? `translateY(${way * -110}%)` : "none" },
          { opacity: 1, transform: "none" },
        ],
        { duration: kind === "slide" ? 420 : 240, easing: SOFT },
      );
    // Only when it comes in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // It goes when its time is up. The time stands still while someone is on it.
  const stay = busy ? 0 : (entry.seconds ?? seconds + (action ? 3 : 0)) * 1000;
  const left = useRef(stay);
  useEffect(() => void (left.current = stay), [stay, version]);
  useEffect(() => {
    if (!stay || !running || leaving) return;
    const from = performance.now();
    const timer = setTimeout(() => store.close(id), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(400, left.current - (performance.now() - from));
    };
  }, [id, stay, running, leaving, version]);

  useEffect(() => {
    if (!leaving) return;
    const side = drag.current?.at ?? 0;
    if (kind !== "none")
      element.current?.animate(
        [
          {},
          {
            opacity: 0,
            transform: side
              ? `translateX(${Math.sign(side) * 110}%)`
              : kind === "slide"
                ? `translateY(${way * -40}%) scale(0.96)`
                : "none",
          },
        ],
        { duration: OUT, easing: "ease-out", fill: "forwards" },
      );
    const timer = setTimeout(() => store.remove(id), kind === "none" ? 0 : OUT);
    return () => clearTimeout(timer);
  }, [leaving, id, kind, way]);

  /** It follows a finger to either side, and goes when it is let go far enough out or fast enough. */
  const move = {
    onPointerDown(event: PointerEvent<HTMLLIElement>) {
      if (event.button || leaving || (event.target as Element).closest("button, a, input")) return;
      drag.current = { x: event.clientX, at: 0, from: event.timeStamp };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLLIElement>) {
      if (!drag.current || leaving) return;
      drag.current.at = event.clientX - drag.current.x;
      event.currentTarget.style.transition = "none";
      event.currentTarget.style.transform = `translateX(${drag.current.at}px)`;
      event.currentTarget.style.opacity = String(1 - Math.min(Math.abs(drag.current.at) / 400, 0.6));
    },
    onPointerUp(event: PointerEvent<HTMLLIElement>) {
      if (!drag.current || leaving) return;
      const { at, from } = drag.current;
      if (Math.abs(at) > 90 || (Math.abs(at) > 20 && Math.abs(at) / (event.timeStamp - from) > 0.4))
        return store.close(id);
      settle(event.currentTarget);
    },
    onPointerCancel: (event: PointerEvent<HTMLLIElement>) => !leaving && settle(event.currentTarget),
  };
  function settle(item: HTMLElement) {
    drag.current = null;
    item.style.transition = `transform 320ms ${SOFT}, opacity 320ms, translate 320ms ${SOFT}, scale 320ms ${SOFT}`;
    item.style.transform = "";
    item.style.opacity = "";
  }

  return (
    <li
      ref={element}
      {...move}
      inert={!shown || leaving}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        store.close(id);
      }}
      data-tone={tone}
      className={cn(
        "absolute inset-x-0 touch-pan-y overflow-clip select-none",
        toastShape,
        top ? "top-0 origin-bottom" : "bottom-0 origin-top",
        !shown && "opacity-0",
      )}
      style={
        {
          zIndex: 200 - at * 2 + Number(Boolean(leaving)),
          height,
          translate: `0 ${way * y}px`,
          scale,
          transition:
            kind === "none"
              ? "none"
              : `translate 320ms ${SOFT}, scale 320ms ${SOFT}, height 320ms ${SOFT}, opacity 320ms, transform 320ms ${SOFT}`,
        } as CSSProperties
      }
    >
      <div ref={inner} className={cn("transition-opacity duration-200", height !== undefined && "opacity-0")}>
        <ToastFace
          title={title}
          detail={detail}
          tone={tone}
          icon={busy ? undefined : icon}
          sign={sign ? sign(running) : busy ? <Spinner /> : undefined}
          onClose={() => store.close(id)}
          closeLabel={closeLabel}
          action={
            action && (
              <Button
                size="small"
                variant="soft"
                onClick={() => {
                  action.onPress();
                  store.close(id);
                }}
              >
                {action.label}
              </Button>
            )
          }
        />
      </div>
      {/* How long it stays, along its foot. It waits when the message does. */}
      {stay > 0 && !sign && shown && height === undefined && kind !== "none" && (
        <span
          key={version}
          aria-hidden
          className="absolute inset-x-4 bottom-0 h-px origin-left animate-[look-drain_linear_both] bg-(--btn-tone) opacity-35 rtl:origin-right"
          style={{ animationDuration: `${stay}ms`, animationPlayState: running && !leaving ? "running" : "paused" }}
        />
      )}
    </li>
  );
}

const tones: Record<ToastTone, string> = {
  neutral: "text-(--btn-tone) [&_svg]:size-[1.15em]",
  success: "text-(--btn-green) [&_svg]:size-[1.15em]",
  warning: "text-(--btn-amber) [&_svg]:size-[1.15em]",
  danger: "text-(--btn-red) [&_svg]:size-[1.15em]",
};

/** A sign for each kind of news, so it does not depend on color alone. It draws itself. */
export function Sign({ tone }: { tone: ToastTone }) {
  const path = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      path.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 420,
        delay: 160,
        easing: SOFT,
        fill: "backwards",
      });
  }, [tone]);
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {tone === "warning" ? <path d="M10 3 2.5 16.5h15Z" /> : <circle cx="10" cy="10" r="7.75" />}
      <path
        ref={path}
        pathLength={1}
        strokeDasharray="1 2"
        d={
          {
            neutral: "M10 9.25V13.5",
            success: "m6.75 10.25 2.25 2.25 4.25-4.75",
            warning: "M10 8v4",
            danger: "m7.5 7.5 5 5M12.5 7.5l-5 5",
          }[tone]
        }
      />
      {(tone === "neutral" || tone === "warning") && (
        <path d={tone === "neutral" ? "M10 6.5v.01" : "M10 14.2v.01"} strokeWidth="1.9" />
      )}
    </svg>
  );
}
