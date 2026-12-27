"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { CheckboxGroup } from "../checkbox-group";
import { Input } from "../input";
import { Popover } from "../popover";
import { ToggleButtonGroup } from "../toggle-button-group";
import { fact, line, useStill } from "./button-parts";
import { ChoiceMenu } from "./choice-menu";
import { dress } from "./dress";
import { Reveal } from "./reveal";
import { CloseIcon, FilterIcon, SearchIcon } from "./signs";

/** Something to filter by, with what it can be. */
export type DataFacet = {
  id: string;
  label: string;
  options: readonly (string | { value: string; label: string; hint?: string })[];
};
export type DataView = {
  /** The words people look for. */
  search: string;
  /** What is picked, by the name of the facet. */
  filters: Readonly<Record<string, readonly string[]>>;
  /** The order. */
  sort?: string;
  /** How it is shown. */
  layout?: string;
};
export type ToolbarBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** Everything that is set, when you keep it yourself. */
    value?: DataView;
    /** What is set at the start. */
    defaultValue?: Partial<DataView>;
    /** Runs with everything on every change. Use it to filter and sort your rows. */
    onValueChange?: (value: DataView) => void;
    /** What people can filter by. */
    facets?: readonly DataFacet[];
    /** The orders they can choose from. */
    sorts?: readonly { value: string; label: string }[];
    /** The ways it can be shown, such as a list and tiles. */
    layouts?: readonly { value: string; label: string; icon: ReactNode }[];
    /** How many rows are left, such as `12 ferries`. Screen readers hear it when it changes. */
    count?: ReactNode;
    /** What the search field says. An empty text leaves it out. */
    searchLabel?: string;
    /** Something at the end, such as a Button. */
    end?: ReactNode;
    /** What it is for, for screen readers. */
    label?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
  };

const words = { filters: "Filters", sort: "Sort by", layout: "Show as", clear: "Clear all", remove: "Remove" };
const EMPTY: DataView = { search: "", filters: {} };
const read = (option: DataFacet["options"][number]) =>
  typeof option === "string" ? { value: option, label: option, hint: undefined } : option;

export function ToolbarBase({
  value,
  defaultValue,
  onValueChange,
  facets = [],
  sorts = [],
  layouts = [],
  count,
  searchLabel = "Search",
  end,
  label = "What is shown",
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  over,
  swap,
  extra,
  ...props
}: ToolbarBaseProps & {
  /** Stands over the bar. */
  over?: (now: DataView, set: (next: DataView) => void) => ReactNode;
  /** Takes the place of the bar. */
  swap?: ReactNode;
  /** Stands beside the button that clears. */
  extra?: ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const chips = useRef<HTMLDivElement>(null);
  useReflow(chips, !still);
  const [now, setNow] = useKept<DataView>(
    value,
    { ...EMPTY, sort: sorts[0]?.value, layout: layouts[0]?.value, ...defaultValue },
    onValueChange,
  );
  const picked = facets.flatMap((facet) =>
    (now.filters[facet.id] ?? []).map((each) => ({
      facet,
      each,
      name: facet.options.map(read).find((option) => option.value === each)?.label ?? each,
    })),
  );
  const setFacet = (id: string, next: readonly string[]) => setNow({ ...now, filters: { ...now.filters, [id]: next } });
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress({ ...looks, className, style }, "@container w-full min-w-0 text-start text-sm")}
    >
      {over?.(now, setNow)}
      {swap ?? (
        <div className="flex flex-wrap items-center gap-2">
          {searchLabel && (
            <Input
              {...looks}
              type="search"
              size="small"
              aria-label={searchLabel}
              placeholder={searchLabel}
              icon={<SearchIcon />}
              clearable
              value={now.search}
              onValueChange={(search) => setNow({ ...now, search: String(search) })}
              className="min-w-40 flex-1 @xl:max-w-64"
            />
          )}
          {facets.length > 0 && (
            <Popover
              {...looks}
              label={say.filters}
              className="w-64"
              content={
                <div className="grid gap-4">
                  {facets.map((facet) => (
                    <CheckboxGroup
                      key={facet.id}
                      {...looks}
                      size="small"
                      label={facet.label}
                      items={facet.options.map(read)}
                      value={[...(now.filters[facet.id] ?? [])]}
                      onValueChange={(next) => setFacet(facet.id, next)}
                    />
                  ))}
                </div>
              }
            >
              <Button {...looks} size="small" variant="outline" icon={<FilterIcon />}>
                {say.filters}
                {picked.length > 0 && <span className={cn("text-(--btn-muted)", fact)}>{picked.length}</span>}
              </Button>
            </Popover>
          )}
          <div className="ms-auto flex flex-wrap items-center gap-2">
            {sorts.length > 0 && (
              <ChoiceMenu
                looks={looks}
                label={say.sort}
                value={now.sort}
                choices={sorts}
                onChoose={(sort) => setNow({ ...now, sort })}
              />
            )}
            {layouts.length > 0 && (
              <ToggleButtonGroup
                {...looks}
                size="small"
                iconOnly
                label={say.layout}
                items={layouts}
                value={now.layout ?? null}
                onValueChange={(layout) => layout && setNow({ ...now, layout })}
              />
            )}
            {end}
          </div>
        </div>
      )}
      <Reveal open={!swap && (picked.length > 0 || count !== undefined)} still={still}>
        <div ref={chips} className="relative flex min-h-10 flex-wrap items-center gap-1.5 pt-2.5">
          {picked.map(({ facet, each, name }) => (
            <span
              key={`${facet.id}/${each}`}
              data-flow={`${facet.id}/${each}`}
              className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-(--btn-corner) border border-(--btn-line) ps-2.5 pe-1 text-[0.8125rem]"
            >
              <span className="truncate">
                <span className="text-(--btn-muted)">{facet.label}: </span>
                {name}
              </span>
              <button
                type="button"
                aria-label={`${say.remove} ${facet.label}: ${name}`}
                onClick={() =>
                  setFacet(
                    facet.id,
                    now.filters[facet.id]!.filter((other) => other !== each),
                  )
                }
                className={cn(
                  "grid size-5 shrink-0 cursor-pointer place-items-center rounded-full text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone)",
                  line,
                )}
              >
                <CloseIcon className="size-3" />
              </button>
            </span>
          ))}
          {picked.length > 0 && (
            <Button
              {...looks}
              data-flow="clear"
              size="small"
              variant="quiet"
              onClick={() => setNow({ ...now, filters: {} })}
            >
              {say.clear}
            </Button>
          )}
          {extra}
          {count !== undefined && (
            <span role="status" className="ms-auto text-[0.8125rem] text-(--btn-muted) tabular-nums">
              {count}
            </span>
          )}
        </div>
      </Reveal>
    </div>
  );
}
