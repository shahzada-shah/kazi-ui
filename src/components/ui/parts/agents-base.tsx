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
import { ChevronsUpDownIcon } from "./signs";

export type AgentStatus = "ready" | "busy" | "offline";
export type PickableAgent = {
  id: string;
  name: string;
  /** What it does, in one line. */
  role?: string;
  picture?: string;
  /** A sign in place of a picture. */
  icon?: ReactNode;
  /** What it can do, in single words. */
  tags?: readonly string[];
  status?: AgentStatus;
};
export type AgentsBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The agents to choose from. */
    agents?: readonly PickableAgent[];
    /** The one that is chosen, when you keep it yourself. */
    value?: string;
    /** The one that is chosen at the start. */
    defaultValue?: string;
    /** Runs when another one is chosen. */
    onValueChange?: (id: string) => void;
    /** What the search field says, or `false` for none. */
    search?: string | false;
    /** What stands on the button before one is chosen. */
    placeholder?: string;
    /** What is chosen, for screen readers. */
    label?: string;
    /** The words for how an agent stands. */
    labels?: Partial<Record<AgentStatus, string>>;
    /** How large the button is. */
    size?: ButtonSize;
    /** Off: it can be seen, and not used. */
    disabled?: boolean;
  };

const NONE: readonly PickableAgent[] = [];
const words = { ready: "Ready", busy: "At work", offline: "Offline" };
// Each has a shape of its own, so it does not depend on color.
const marks = {
  ready: "bg-(--btn-green)",
  busy: "border-2 border-(--btn-amber)",
  offline: "border border-(--btn-muted)",
};

export type AgentsParts = {
  groupOf?: (agent: PickableAgent) => string | undefined;
  /** Something to press at the end of a row. */
  side?: (agent: PickableAgent, close: () => void) => ReactNode;
  onKey?: (event: KeyboardEvent, id: string | undefined, close: () => void) => boolean;
};

export function AgentsBase({
  agents = NONE,
  value,
  defaultValue = "",
  onValueChange,
  search = "Search by name or skill",
  placeholder = "Choose an agent",
  label = "Agent",
  labels,
  size = "medium",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: AgentsBaseProps & { parts?: AgentsParts }) {
  const looks = { accent, theme, motion, corners };
  const [picked, setPicked] = useKept(value, defaultValue, onValueChange);
  const now = agents.find(({ id }) => id === picked);
  const face = (agent: PickableAgent, wide: number) => (
    <Avatar
      {...looks}
      aria-hidden
      name={agent.name}
      src={agent.picture}
      icon={agent.icon}
      size={wide}
      className="shrink-0"
    />
  );
  const stands = (status: AgentStatus) => (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.75rem] text-(--btn-muted)">
      <span aria-hidden className={cn("size-2 rounded-full", marks[status])} />
      {labels?.[status] ?? words[status]}
    </span>
  );
  return (
    <div {...props} {...dress({ ...looks, className, style }, "w-full max-w-80 min-w-0 text-sm")}>
      <Chooser
        looks={looks}
        label={label}
        search={search}
        empty="No agent fits that"
        className="w-88"
        value={picked}
        onPick={setPicked}
        items={agents.map((agent) => ({
          value: agent.id,
          label: agent.name,
          words: [agent.role, ...(agent.tags ?? [])].join(" "),
          group: parts?.groupOf?.(agent),
          disabled: agent.status === "offline",
          agent,
        }))}
        onKey={parts?.onKey && ((event, item, close) => parts.onKey!(event, item?.value, close))}
        side={parts?.side && (({ agent }, close) => parts.side!(agent, close))}
        row={({ agent }) => (
          <>
            {face(agent, 32)}
            <span className="grid min-w-0 flex-1 gap-0.5 leading-snug">
              <span className="flex items-center gap-2">
                <span className="truncate font-medium">{agent.name}</span>
                {agent.status && stands(agent.status)}
              </span>
              {agent.role && <span className="truncate text-[0.8125rem] text-(--btn-muted)">{agent.role}</span>}
              {agent.tags && agent.tags.length > 0 && (
                <span className="flex flex-wrap gap-1 pt-0.5">
                  {agent.tags.map((tag) => (
                    <Badge {...looks} key={tag} size="small" variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </span>
              )}
            </span>
          </>
        )}
        trigger={(opens) => (
          <button
            {...opens}
            type="button"
            disabled={disabled}
            aria-label={`${label}: ${now?.name ?? "none"}`}
            className={cn(
              "flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[min(0.6875rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) text-start transition-colors duration-150 hover:bg-(--btn-soft) aria-expanded:bg-(--btn-soft) disabled:cursor-default disabled:opacity-50 disabled:hover:bg-(--btn-panel)",
              {
                small: "min-h-8 px-1.5 py-1 text-[0.8125rem]",
                medium: "min-h-12 px-2 py-1.5",
                large: "min-h-14 px-2.5 py-2 text-[0.9375rem]",
              }[size],
              line,
            )}
          >
            {now && face(now, { small: 20, medium: 32, large: 36 }[size])}
            <span className="min-w-0 flex-1 leading-snug">
              <span className={cn("block truncate font-medium", !now && "ps-1 font-normal text-(--btn-muted)")}>
                {now?.name ?? placeholder}
              </span>
              {size !== "small" && now?.role && (
                <span className="block truncate text-[0.8125rem] text-(--btn-muted)">{now.role}</span>
              )}
            </span>
            {now?.status && stands(now.status)}
            <ChevronsUpDownIcon className="size-4 shrink-0 text-(--btn-muted)" />
          </button>
        )}
      />
    </div>
  );
}
