"use client";

import { onScreen } from "@/lib/on-screen";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { around, boundsOf, keepInside, sightOf, toSpot, type MapBounds, type MapSight } from "@/lib/globe";
import type { Look } from "@/lib/look";
import { pull } from "@/lib/pull";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { edged, line, lineInside, useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { CloseIcon, MapPinIcon, MinusIcon, PlusIcon, RefreshIcon } from "./signs";

export type MapPlace = {
  id: string;
  name: string;
  /** Degrees north, below zero in the south. */
  lat: number;
  /** Degrees east, below zero in the west. */
  lng: number;
  /** A quieter line under its name. */
  detail?: ReactNode;
  /** More, in the panel that opens. */
  content?: ReactNode;
  /** A sign in place of the pin. */
  icon?: ReactNode;
};
export type MapBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The places on it. */
    places?: readonly MapPlace[];
    /** The one that is open, when you keep it yourself. */
    value?: string | null;
    /** The one that is open at the start. */
    defaultValue?: string | null;
    /** Runs when another one opens, or closes. */
    onValueChange?: (id: string | null) => void;
    /** The area it shows and stays in. Left out, it takes in all places. */
    bounds?: MapBounds;
    /** A drawing of that area, such as an `svg`. */
    children?: ReactNode;
    /** The address of map pictures, with `{z}`, `{x}` and `{y}` in it. They are shown in gray. */
    tiles?: string;
    /** Whose map it is. Those who give away map pictures ask for this line. */
    credit?: ReactNode;
    /** The width of the map for a height of 1. */
    ratio?: number;
    /** The same places as a list: beside the map where there is room, always under it, or not at all. */
    list?: "side" | "under" | "none";
    /** How many times it can get twice as large. */
    steps?: number;
    /** What it is, for screen readers. */
    label?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = {
  larger: "Larger",
  smaller: "Smaller",
  reset: "As it was",
  close: "Close",
  help: "The arrow keys move the map, plus and minus change its size, and 0 puts it back.",
  empty: "No places here",
};
const NONE: readonly MapPlace[] = [];
/** One pin, or several that stand too close. The numbers go from 0 to 1 across the map. */
export type MapMark = { key: string; left: number; top: number; places: readonly MapPlace[] };
export type MapParts = {
  /** Puts pins together that would cover each other. */
  gather?: (marks: MapMark[], width: number, ratio: number) => MapMark[];
  /** Over the map, at the top. It gets what is in view, and whether someone moved it. */
  over?: (view: MapBounds, moved: boolean) => ReactNode;
  /** Which places are on the list and on the map. */
  keep?: (place: MapPlace) => boolean;
};

export function MapBase({
  places = NONE,
  value,
  defaultValue = null,
  onValueChange,
  bounds,
  children,
  tiles,
  credit,
  ratio = 1.6,
  list = "side",
  steps = 5,
  label = "Map",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: MapBaseProps & { parts?: MapParts }) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useKept(value, defaultValue, onValueChange);
  const [stop, setStop] = useState<string | null>(null);
  const [holding, setHolding] = useState(false);
  const start = keepInside(
    bounds || places.length === 0
      ? sightOf(bounds ?? { north: 70, south: -50, east: 180, west: -180 }, ratio, true)
      : sightOf(around(places), ratio, false),
    bounds,
    ratio,
  );
  const [moved, setMoved] = useState<MapSight | null>(null);
  const sight = moved ?? start;
  const [most, least] = [bounds ? start.span : Math.min(1, start.span * 4), start.span / 2 ** steps];
  const look = (next: MapSight) =>
    setMoved(keepInside({ ...next, span: Math.min(most, Math.max(least, next.span)) }, bounds, ratio));
  const place = (spot: { x: number; y: number }) => ({
    left: 0.5 + (spot.x - sight.x) / sight.span,
    top: 0.5 + ((spot.y - sight.y) / sight.span) * ratio,
  });
  /** Closer or further, while the point under the pointer stays where it is. */
  const zoom = (times: number, left = 0.5, top = 0.5) => {
    const span = Math.min(most, Math.max(least, sight.span / times));
    look({
      x: sight.x + (left - 0.5) * (sight.span - span),
      y: sight.y + ((top - 0.5) * (sight.span - span)) / ratio,
      span,
    });
  };
  const latest = useRef(zoom);
  useEffect(() => void (latest.current = zoom));
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    // With the wheel alone the page scrolls. Two fingers on a pad come with the control key.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const box = element.getBoundingClientRect();
      latest.current(
        2 ** (-event.deltaY / 100),
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height,
      );
    };
    element.addEventListener("wheel", wheel, { passive: false });
    const watch = new ResizeObserver(() => setWidth(element.clientWidth));
    watch.observe(element);
    return () => {
      element.removeEventListener("wheel", wheel);
      watch.disconnect();
    };
  }, []);

  const shown = parts?.keep ? places.filter(parts.keep) : places;
  const single = shown.map((each): MapMark => ({ key: each.id, ...place(toSpot(each)), places: [each] }));
  const marks = parts?.gather?.(single, width || 600, ratio) ?? single;
  const picked = shown.find((each) => each.id === open);
  const at = picked && place(toSpot(picked));
  const reached = marks.some(({ key }) => key === stop) ? stop : marks[0]?.key;
  /** Brings a place into view, when it is at the edge or beyond. */
  const show = (each: MapPlace) => {
    const { left, top } = place(toSpot(each));
    if (left < 0.08 || left > 0.92 || top < 0.12 || top > 0.92) look({ ...sight, ...toSpot(each) });
  };
  const press = (mark: MapMark) => {
    if (mark.places.length > 1) return look(sightOf(around(mark.places), ratio, false));
    choose(mark.places[0]);
  };
  const choose = (each: MapPlace) => {
    if (open === each.id) return setOpen(null);
    show(each);
    setOpen(each.id);
    requestAnimationFrame(() => document.getElementById(`${id}-card`)?.focus({ preventScroll: true }));
  };
  const close = () => {
    setOpen(null);
    document.getElementById(`${id}-${open}`)?.focus({ preventScroll: true });
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && picked) return close();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const pin = (event.target as HTMLElement).matches("[data-item]");
    const own = event.target === event.currentTarget;
    if (!pin && !own) return;
    if (pin) {
      const next = rove(event);
      const mark = marks.find(({ key }) => key === next);
      if (mark) {
        setStop(mark.key);
        return show(mark.places[0]);
      }
    }
    const by = own
      ? { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
      : undefined;
    if (by)
      look({ ...sight, x: sight.x + by[0] * sight.span * 0.15, y: sight.y + (by[1] * sight.span * 0.15) / ratio });
    else if (event.key === "+" || event.key === "=") zoom(2);
    else if (event.key === "-") zoom(0.5);
    else if (event.key === "0") setMoved(null);
    else return;
    event.preventDefault();
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (event.button > 0 || (event.target as HTMLElement).closest("button, a, [role=dialog]")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const from = sight;
    pull(event, {
      move: (x, y) => {
        if (Math.hypot(x, y) < 3) return;
        setHolding(true);
        setMoved(
          keepInside(
            { ...from, x: from.x - (x / box.width) * from.span, y: from.y - (y / box.width) * from.span },
            bounds,
            ratio,
          ),
        );
      },
      end: () => setHolding(false),
    });
  };
  const glide =
    !still && !holding && "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
  const percent = (part: number) => `${Math.round(part * 1e6) / 1e4}%`;
  const spread = (box: MapBounds) => {
    const [a, b] = [place(toSpot({ lat: box.north, lng: box.west })), place(toSpot({ lat: box.south, lng: box.east }))];
    return {
      left: percent(a.left),
      top: percent(a.top),
      width: percent(b.left - a.left),
      height: percent(b.top - a.top),
    };
  };
  // Map pictures come in sizes that double. This takes the one that is nearest.
  const level = width ? Math.max(0, Math.min(19, Math.round(Math.log2(width / 256 / sight.span)))) : 0;
  const many = 2 ** level;
  const pictures =
    tiles && width
      ? range((sight.x - sight.span / 2) * many, (sight.x + sight.span / 2) * many, many).flatMap((x) =>
          range((sight.y - sight.span / ratio / 2) * many, (sight.y + sight.span / ratio / 2) * many, many).map(
            (y) => ({ x, y }),
          ),
        )
      : [];
  const beside = list === "side" && shown.length > 0;
  return (
    <div
      {...props}
      {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 overflow-clip text-start text-sm")}
    >
      <div className={cn(beside && "@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_15rem]")}>
        <div
          ref={frame}
          role="group"
          aria-label={label}
          aria-describedby={`${id}-help`}
          tabIndex={0}
          dir="ltr"
          onKeyDown={keys}
          onPointerDown={drag}
          onDoubleClick={(event) => {
            if ((event.target as HTMLElement).closest("button, a, [role=dialog]")) return;
            const box = event.currentTarget.getBoundingClientRect();
            zoom(2, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
          }}
          className={cn(
            "relative isolate w-full touch-none overflow-clip bg-(--btn-soft) select-none",
            holding ? "cursor-grabbing" : "cursor-grab",
            lineInside,
          )}
          style={{ aspectRatio: ratio }}
        >
          {children && (bounds || places.length > 0) && (
            <div
              aria-hidden
              className={cn("pointer-events-none absolute [&>*]:size-full", glide)}
              style={spread(bounds ?? around(places))}
            >
              {children}
            </div>
          )}
          {tiles && (
            <div aria-hidden className="pointer-events-none absolute inset-0 isolate grayscale">
              {pictures.map(({ x, y }) => {
                const { left, top } = place({ x: x / many, y: y / many });
                // A hair larger, so that no line shows between two of them.
                return (
                  <img
                    key={`${level}/${x}/${y}`}
                    src={tiles.replace("{z}", String(level)).replace("{x}", String(x)).replace("{y}", String(y))}
                    alt=""
                    draggable={false}
                    className={cn("absolute max-w-none", glide)}
                    style={{
                      left: percent(left),
                      top: percent(top),
                      width: `calc(${percent(1 / many / sight.span)} + 1px)`,
                      height: `calc(${percent(ratio / many / sight.span)} + 1px)`,
                    }}
                  />
                );
              })}
              {/* Turns the light and the dark of the pictures around in the dark. */}
              <div className="absolute inset-0 bg-[light-dark(black,white)] mix-blend-difference" />
            </div>
          )}
          <ul ref={onScreen} role="list" aria-label="Pins" className="kazi-list m-0 list-none p-0">
            {marks.map((mark) => {
              const [first] = mark.places;
              const group = mark.places.length > 1;
              const on = !group && first.id === open;
              return (
                <li
                  key={mark.key}
                  className={cn("absolute -translate-1/2", glide)}
                  style={{ left: percent(mark.left), top: percent(mark.top), zIndex: on ? 2 : 1 }}
                >
                  <button
                    type="button"
                    id={`${id}-${mark.key}`}
                    data-item={mark.key}
                    tabIndex={mark.key === reached ? 0 : -1}
                    aria-expanded={group ? undefined : on}
                    aria-label={group ? `${mark.places.length} places near ${first.name}` : first.name}
                    onFocus={() => setStop(mark.key)}
                    onClick={() => press(mark)}
                    className={cn(
                      "relative grid size-7 cursor-pointer place-items-center rounded-full border border-(--btn-panel) bg-(--btn-live-solid) font-mono text-[0.75rem] font-medium text-(--btn-live-on) tabular-nums transition-[scale] duration-150 after:absolute after:-inset-2 hover:scale-110 motion-reduce:hover:scale-100 [&_svg]:size-3.5",
                      on && "scale-125 motion-reduce:scale-100",
                      line,
                    )}
                  >
                    {group ? mark.places.length : (first.icon ?? <MapPinIcon />)}
                  </button>
                </li>
              );
            })}
          </ul>
          {picked && at && at.left > -0.02 && at.left < 1.02 && at.top > -0.02 && at.top < 1.02 && (
            <div
              id={`${id}-card`}
              role="dialog"
              aria-label={picked.name}
              tabIndex={-1}
              className={cn(
                "absolute z-3 w-60 max-w-[calc(100%-1.5rem)] cursor-auto rounded-[min(0.75rem,var(--btn-corner))] p-3 pe-10 outline-none select-text [--fill:var(--btn-float)]",
                edged,
                glide,
              )}
              // It moves along its own width, so it never leaves the map.
              style={{
                left: percent(at.left),
                top: percent(at.top),
                translate: `${percent(-Math.min(1, Math.max(0, (at.left - 0.05) / 0.9)))} ${at.top > 0.5 ? "calc(-100% - 1.375rem)" : "1.375rem"}`,
              }}
            >
              <p className="font-medium">{picked.name}</p>
              {picked.detail && <p className="text-[0.8125rem] leading-snug text-(--btn-muted)">{picked.detail}</p>}
              {picked.content && <div className="mt-2 text-[0.8125rem] leading-snug">{picked.content}</div>}
              <Button
                {...looks}
                size="small"
                variant="quiet"
                icon={<CloseIcon />}
                aria-label={say.close}
                onClick={close}
                className="absolute end-1 top-1"
              />
            </div>
          )}
          <div
            className={cn(
              "absolute end-2.5 bottom-2.5 grid overflow-clip rounded-[min(0.625rem,var(--btn-corner))] [--fill:var(--btn-panel)]",
              edged,
            )}
          >
            {(
              [
                [say.larger, PlusIcon, () => zoom(2), sight.span <= least * 1.001],
                [say.smaller, MinusIcon, () => zoom(0.5), sight.span >= most * 0.999],
                [say.reset, RefreshIcon, () => setMoved(null), !moved],
              ] as const
            ).map(([name, Sign, run, off]) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-disabled={off || undefined}
                onClick={off ? undefined : run}
                className={cn(
                  "grid size-8 cursor-pointer place-items-center transition-colors duration-150 not-first:border-t not-first:border-(--btn-line) hover:bg-(--btn-soft) aria-disabled:cursor-default aria-disabled:text-(--btn-muted) aria-disabled:opacity-50",
                  lineInside,
                )}
              >
                <Sign className="size-4" />
              </button>
            ))}
          </div>
          {parts?.over && (
            <div className="absolute inset-x-2.5 top-2.5 flex justify-center">
              {parts.over(boundsOf(sight, ratio), moved !== null)}
            </div>
          )}
          {credit && (
            <p className="absolute start-0 bottom-0 max-w-[calc(100%-4rem)] cursor-auto rounded-se-[0.375rem] bg-(--btn-panel) px-1.5 py-0.5 text-[0.75rem] text-(--btn-muted)">
              {credit}
            </p>
          )}
        </div>
        {list !== "none" && (
          <ul
            role="list"
            aria-label={`${label}, as a list`}
            className={cn(
              "relative m-0 list-none overflow-y-auto overscroll-contain border-t border-(--btn-line) p-1.5 [scrollbar-width:thin]",
              beside ? "max-h-56 @2xl:max-h-none @2xl:border-s @2xl:border-t-0 @2xl:[contain:size]" : "max-h-56",
            )}
          >
            {shown.map((each) => (
              <li key={each.id}>
                <button
                  type="button"
                  aria-pressed={each.id === open}
                  onClick={() => choose(each)}
                  className={cn(
                    "block w-full cursor-pointer rounded-[min(0.5rem,var(--btn-corner))] px-2.5 py-2 text-start leading-snug transition-colors duration-150 hover:bg-(--btn-soft) aria-pressed:bg-(--btn-soft)",
                    lineInside,
                  )}
                >
                  <span className="block truncate font-medium">{each.name}</span>
                  {each.detail && (
                    <span className="block truncate text-[0.8125rem] text-(--btn-muted)">{each.detail}</span>
                  )}
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="px-2.5 py-6 text-center text-(--btn-muted)">{say.empty}</li>}
          </ul>
        )}
      </div>
      <span id={`${id}-help`} hidden>
        {say.help}
      </span>
    </div>
  );
}

const range = (from: number, to: number, end: number) => {
  const first = Math.max(0, Math.floor(from));
  return Array.from({ length: Math.max(0, Math.min(end, Math.ceil(to)) - first) }, (_, index) => first + index);
};
