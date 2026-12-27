"use client";

import {
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Input } from "../input";
import { lineInside } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { dress, panel } from "./dress";
import { SearchIcon } from "./signs";

export type PickableIcon = ComponentType<{
  size?: number | string;
  variant?: "outline" | "solid" | "duotone";
  weight?: "thin" | "light" | "regular" | "bold";
  strokeWidth?: number;
  rotate?: number;
  flip?: "horizontal" | "vertical" | "both";
  ref?: React.Ref<SVGSVGElement>;
}>;
export type PickableEntry = { name: string; category?: string; tags?: readonly string[]; aliases?: readonly string[] };
export type IconPreview = { variant: "outline" | "solid" | "duotone"; weight: "thin" | "light" | "regular" | "bold" };

export type IconGridProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The icons to pick from, by name: `iconRegistry`, or a few of your own. */
    icons?: Readonly<Record<string, PickableIcon>>;
    /** Their categories and other words for them, such as `iconMeta` from `kazi-ui/icons/meta`. */
    catalog?: readonly PickableEntry[];
    /** The name of the one that is picked, when you keep it yourself. */
    value?: string | null;
    /** The one that is picked at the start. */
    defaultValue?: string | null;
    /** Runs with the name of the one that was picked. */
    onValueChange?: (name: string) => void;
    /** How they are drawn at the start. */
    defaultPreview?: Partial<IconPreview>;
    /** Leaves out the menus for how they are drawn. */
    hidePreview?: boolean;
    /** How high the list is. */
    height?: string;
    /** What it is, for screen readers. */
    label?: string;
    /** A panel with a line around it, or without one for inside a Popover. */
    variant?: "card" | "plain";
  };

const NONE = {};
const styles = [
  { value: "outline", label: "Outline" },
  { value: "solid", label: "Solid" },
  { value: "duotone", label: "Duotone" },
];
const weights = [
  { value: "thin", label: "Thin" },
  { value: "light", label: "Light" },
  { value: "regular", label: "Regular" },
  { value: "bold", label: "Bold" },
];
/** `ArrowRight` as people say it. */
export const spokenIcon = (name: string) =>
  name.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/^./, (letter) => letter.toUpperCase());

export function IconGridBase({
  icons = NONE,
  catalog,
  value,
  defaultValue = null,
  onValueChange,
  defaultPreview,
  hidePreview = false,
  height = "18rem",
  label = "Icons",
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  under,
  ...props
}: IconGridProps & {
  /** Stands over the list. It can pick one. */
  over?: (pick: (name: string) => void, preview: IconPreview) => ReactNode;
  /** Stands under the list. */
  under?: (name: string | null, preview: IconPreview) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const list = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useKept<string | null>(
    value,
    defaultValue,
    (name) => name !== null && onValueChange?.(name),
  );
  const [words, setWords] = useState("");
  const [group, setGroup] = useState("");
  const [preview, setPreview] = useState<IconPreview>({ variant: "outline", weight: "regular", ...defaultPreview });
  const [stop, setStop] = useState<string | null>(null);
  const known = useMemo(() => new Map(catalog?.map((entry) => [entry.name, entry])), [catalog]);
  const all = useMemo(
    () => Object.entries(icons).map(([key, Drawn]) => ({ name: key.replace(/(?<=.)Icon$/, ""), Drawn })),
    [icons],
  );
  const groups = [...new Set(all.map(({ name }) => known.get(name)?.category).filter((each) => each !== undefined))];
  const wanted = words.trim().toLowerCase().split(/\s+/);
  const shown = all.filter(({ name }) => {
    const entry = known.get(name);
    const text =
      `${spokenIcon(name)} ${name} ${[entry?.aliases ?? [], entry?.tags ?? [], entry?.category ?? ""].flat().join(" ")}`.toLowerCase();
    return (!group || entry?.category === group) && wanted.every((word) => text.includes(word));
  });
  const tab = [stop, picked].find((name) => name && shown.some((each) => each.name === name)) ?? shown[0]?.name;

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const cells = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-name]")];
    const at = cells.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const top = cells[0].offsetTop;
    const wide = Math.max(
      1,
      cells.findIndex((cell) => cell.offsetTop > top) === -1
        ? cells.length
        : cells.findIndex((cell) => cell.offsetTop > top),
    );
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const step = {
      ArrowRight: rtl,
      ArrowLeft: -rtl,
      ArrowDown: wide,
      ArrowUp: -wide,
      Home: -at,
      End: cells.length - 1 - at,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    cells[at + step]?.focus();
  }
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, variant === "card" && panel, "flex w-full min-w-0 flex-col text-start")}
    >
      <div className="flex flex-wrap items-center gap-1 p-2">
        <Input
          {...looks}
          type="search"
          size="small"
          aria-label={`Search ${label.toLowerCase()}`}
          placeholder="Search"
          icon={<SearchIcon />}
          clearable
          value={words}
          onValueChange={setWords}
          className="w-full"
        />
        {groups.length > 1 && (
          <ChoiceMenu
            looks={looks}
            label="Group"
            value={group}
            choices={[{ value: "", label: "All groups" }, ...groups.map((each) => ({ value: each, label: each }))]}
            onChoose={setGroup}
          />
        )}
        {!hidePreview && (
          <ChoiceMenu
            looks={looks}
            label="Style"
            value={preview.variant}
            choices={styles}
            onChoose={(next) => setPreview({ ...preview, variant: next as IconPreview["variant"] })}
          />
        )}
        {!hidePreview && preview.variant !== "solid" && (
          <ChoiceMenu
            looks={looks}
            label="Weight"
            value={preview.weight}
            choices={weights}
            onChoose={(next) => setPreview({ ...preview, weight: next as IconPreview["weight"] })}
          />
        )}
      </div>
      {over?.(setPicked, preview)}
      <span role="status" className="sr-only">
        {shown.length} {shown.length === 1 ? "icon" : "icons"}
      </span>
      <div
        ref={list}
        role="listbox"
        aria-label={label}
        onKeyDown={keys}
        className="min-h-0 overflow-y-auto overscroll-contain border-t border-(--btn-line) p-2 [scrollbar-width:thin]"
        style={{ height }}
      >
        {shown.length === 0 ? (
          <p role="presentation" className="py-10 text-center text-sm text-(--btn-muted)">
            {all.length ? "No icon fits. Try another word." : "There are no icons yet"}
          </p>
        ) : (
          <div role="presentation" className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1">
            {shown.map(({ name, Drawn }) => (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={name === picked}
                aria-label={spokenIcon(name)}
                title={spokenIcon(name)}
                data-name={name}
                tabIndex={name === tab ? 0 : -1}
                onFocus={() => setStop(name)}
                onClick={() => setPicked(name)}
                className={cn(
                  "grid aspect-square cursor-pointer place-items-center rounded-[min(0.5rem,var(--btn-corner))] transition-colors duration-150 [contain-intrinsic-size:auto_2.5rem] [content-visibility:auto]",
                  name === picked
                    ? "bg-(--btn-solid) text-(--btn-on)"
                    : "text-(--btn-muted) hover:bg-(--btn-soft) hover:text-(--btn-text)",
                  lineInside,
                )}
              >
                <Drawn size={20} {...preview} />
              </button>
            ))}
          </div>
        )}
      </div>
      {under ? (
        under(picked, preview)
      ) : (
        <p className="truncate border-t border-(--btn-line) px-4 py-2.5 font-mono text-[0.75rem] text-(--btn-muted)">
          {picked ? `${picked}Icon` : `${shown.length} of ${all.length}`}
        </p>
      )}
    </div>
  );
}
