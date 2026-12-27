"use client";

import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Avatar } from "../avatar";
import { Badge } from "../badge";
import { line } from "./button-parts";
import type { ButtonSize } from "./button-props";
import { Chooser } from "./chooser";
import { dress } from "./dress";
import { popupRow } from "./popup";
import { ChevronsUpDownIcon, PlusIcon } from "./signs";

export type Workspace = {
  /** Its name for your app. */
  id: string;
  name: string;
  /** A quieter line under it, such as how many people are in it. */
  hint?: string;
  /** Its picture. Without one it shows its letters. */
  picture?: string;
  /** A sign in place of a picture. */
  icon?: ReactNode;
  /** What it is on, such as `Free` or `Team`. */
  plan?: string;
  disabled?: boolean;
};
export type WorkspaceBaseProps<Space extends Workspace = Workspace> = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> &
  Look & {
    /** The ones people can go to. */
    workspaces?: readonly Space[];
    /** The one people are in, when you keep it yourself. */
    value?: string;
    /** The one people are in at the start. Left out, it is the first. */
    defaultValue?: string;
    /** Runs when they go to another. */
    onValueChange?: (id: string) => void;
    /** Adds a row that makes a new one, and runs when it is pressed. */
    onCreate?: () => void;
    /** What that row says. */
    createLabel?: string;
    /** A field to search in. Left out, it is there with more than six. */
    searchable?: boolean;
    /** How large the button is. */
    size?: ButtonSize;
    /** Only its picture, for a narrow Sidebar. */
    compact?: boolean;
    /** What is chosen, for screen readers. */
    label?: string;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const Face = ({ space, size, looks }: { space: Workspace; size: number; looks: Look }) => (
  <Avatar
    {...looks}
    aria-hidden
    name={space.name}
    src={space.picture}
    icon={space.icon}
    size={size}
    corners={looks.corners ?? "rounded"}
    className="shrink-0"
  />
);

export function WorkspaceBase<Space extends Workspace>({
  workspaces = [],
  value,
  defaultValue,
  onValueChange,
  onCreate,
  createLabel = "New workspace",
  searchable = workspaces.length > 6,
  size = "medium",
  compact = false,
  label = "Workspace",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  groupOf,
  after,
  onKey,
  onGo,
  ...props
}: WorkspaceBaseProps<Space> & {
  groupOf?: (space: Space) => string | undefined;
  /** Stands at the end of a row. */
  after?: (space: Space) => ReactNode;
  onKey?: (event: KeyboardEvent, close: () => void, go: (id: string) => void) => boolean;
  onGo?: (id: string) => void;
}) {
  const looks = { accent, theme, motion, corners };
  const [here, setHere] = useKept(value, defaultValue ?? workspaces[0]?.id ?? "", onValueChange);
  const go = (id: string) => {
    setHere(id);
    onGo?.(id);
  };
  const now = workspaces.find((space) => space.id === here);
  return (
    <div
      {...props}
      {...dress({ ...looks, className, style }, "min-w-0 text-sm", compact ? "w-fit" : "w-full max-w-72")}
    >
      <Chooser
        looks={looks}
        label={label}
        search={searchable && "Search"}
        value={here}
        onPick={go}
        items={workspaces.map((space) => ({
          value: space.id,
          label: space.name,
          words: space.hint,
          group: groupOf?.(space),
          disabled: space.disabled,
          space,
        }))}
        onKey={onKey && ((event, _, close) => onKey(event, close, go))}
        row={({ space }) => (
          <>
            <Face space={space} size={28} looks={looks} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{space.name}</span>
              {space.hint && (
                <span className="block truncate text-[0.8125rem] leading-snug text-(--btn-muted)">{space.hint}</span>
              )}
            </span>
            {space.plan && (
              <Badge {...looks} size="small" variant="outline">
                {space.plan}
              </Badge>
            )}
            {after?.(space)}
          </>
        )}
        foot={
          onCreate &&
          ((close) => (
            <div className="shrink-0 border-t border-(--btn-line) p-1">
              <button
                type="button"
                onClick={() => {
                  close();
                  onCreate();
                }}
                className={cn(popupRow, "cursor-pointer")}
              >
                <span
                  aria-hidden
                  className="grid size-7 place-items-center rounded-[min(0.4375rem,var(--btn-corner))] border border-dashed border-(--btn-faint) text-(--btn-muted)"
                >
                  <PlusIcon />
                </span>
                {createLabel}
              </button>
            </div>
          ))
        }
        trigger={(opens) => (
          <button
            {...opens}
            type="button"
            disabled={disabled}
            aria-label={`${label}: ${now?.name ?? "none"}`}
            className={cn(
              "flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[min(0.6875rem,var(--btn-corner))] text-start transition-colors duration-150 hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft) disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent",
              compact
                ? "p-1"
                : {
                    small: "min-h-10 px-1.5 py-1 text-[0.8125rem]",
                    medium: "min-h-12 p-1.5",
                    large: "min-h-14 p-2 text-[0.9375rem]",
                  }[size],
              line,
            )}
          >
            {now && <Face space={now} size={{ small: 24, medium: 32, large: 36 }[size]} looks={looks} />}
            {!compact && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium tracking-[-0.005em]">{now?.name ?? "Choose one"}</span>
                  {size !== "small" && now?.hint && (
                    <span className="block truncate text-[0.8125rem] leading-snug text-(--btn-muted)">{now.hint}</span>
                  )}
                </span>
                {now?.plan && (
                  <Badge {...looks} size="small" variant="outline">
                    {now.plan}
                  </Badge>
                )}
                <ChevronsUpDownIcon className="size-4 shrink-0 text-(--btn-muted)" />
              </>
            )}
          </button>
        )}
      />
    </div>
  );
}
