"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { Switch } from "../switch";
import { lineInside, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, useAsk, type SettingCardProps } from "./setting-parts";
import { ChevronRightIcon } from "./signs";

export type ServerTool = {
  /** What the assistant calls it. */
  name: string;
  /** What it does. */
  description?: string;
};
export type ToolServer<Tool extends ServerTool = ServerTool> = {
  id: string;
  name: string;
  /** Where it is, or what starts it. */
  address?: string;
  status?: "connected" | "connecting" | "failed";
  /** Why it failed. */
  reason?: string;
  tools?: readonly Tool[];
};
export type ServersBaseProps<Tool extends ServerTool = ServerTool> = SettingCardProps & {
  /** Where the tools come from. */
  servers?: readonly ToolServer<Tool>[];
  /** What is switched off, when you keep it yourself: the id of a server, or `server/tool`. */
  off?: readonly string[];
  /** What is switched off at the start. */
  defaultOff?: readonly string[];
  /** Runs with what is switched off. */
  onOffChange?: (off: readonly string[]) => void;
  /** Tries to reach one again. Adds the button for it to what failed. */
  onReconnect?: (id: string) => void | Promise<unknown>;
  /** The ids that are open at the start. */
  defaultOpen?: readonly string[];
  /** Something to do, such as a Button that adds one. */
  action?: ReactNode;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
const states = {
  connected: ["success", "Connected"],
  connecting: ["warning", "Connecting"],
  failed: ["danger", "Not reached"],
} as const;
/** The tools an assistant can use now. */
export const inUse = <Tool extends ServerTool>(servers: readonly ToolServer<Tool>[], off: readonly string[]) =>
  servers.flatMap(({ id, tools = [], status = "connected" }) =>
    off.includes(id) || status !== "connected" ? [] : tools.filter(({ name }) => !off.includes(`${id}/${name}`)),
  );

function Again({
  run,
  children,
}: {
  run: () => void | Promise<unknown>;
  children: (busy: boolean, start: () => void) => ReactNode;
}) {
  const { busy, ask } = useAsk();
  return children(busy, () => void ask<unknown>(run));
}

export function ServersBase<Tool extends ServerTool = ServerTool>({
  title = "Tools",
  servers = NOTHING,
  off,
  defaultOff = NOTHING,
  onOffChange,
  onReconnect,
  defaultOpen = NOTHING,
  action,
  empty = "No tools yet",
  note,
  foot,
  ...props
}: ServersBaseProps<Tool> & {
  /** Stands after the name of a tool. */
  note?: (tool: Tool) => ReactNode;
  /** Stands under them all. */
  foot?: (off: readonly string[]) => ReactNode;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [stopped, setStopped] = useKept(off, defaultOff, onOffChange);
  const [open, setOpen] = useState(defaultOpen);
  const turn = (key: string, on: boolean) => setStopped(on ? stopped.filter((one) => one !== key) : [...stopped, key]);
  return (
    <SettingCard {...props} title={title} name="Tools" end={action} foot={foot?.(stopped)}>
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {servers.map((server) => {
          const { status = "connected", tools = NOTHING } = server;
          const opened = open.includes(server.id);
          const on = !stopped.includes(server.id);
          const active = tools.filter(({ name }) => !stopped.includes(`${server.id}/${name}`)).length;
          const [tone, word] = states[status];
          return (
            <li key={server.id} className="border-t border-(--btn-line)">
              <div className="flex items-center gap-3 pe-(--in)">
                <button
                  type="button"
                  aria-expanded={opened}
                  aria-controls={`${id}-${server.id}`}
                  onClick={() => setOpen(opened ? open.filter((one) => one !== server.id) : [...open, server.id])}
                  className={cn(
                    "flex min-w-0 flex-1 items-start gap-2.5 py-3.5 ps-(--in) text-start transition-colors duration-150 hover:bg-(--btn-soft)",
                    lineInside,
                  )}
                >
                  <ChevronRightIcon
                    aria-hidden
                    size={16}
                    className={cn(
                      "mt-0.5 shrink-0 text-(--btn-muted)",
                      opened ? "rotate-90" : "rtl:rotate-180",
                      !still && "transition-transform duration-200",
                    )}
                  />
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="truncate font-medium">{server.name}</span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-(--btn-muted)">
                      <Badge {...looks} size="small" variant="plain" dot tone={on ? tone : "neutral"}>
                        {on ? word : "Off"}
                      </Badge>
                      {tools.length > 0 && (
                        <span>
                          {active === tools.length
                            ? `${active} ${active === 1 ? "tool" : "tools"}`
                            : `${active} of ${tools.length} tools`}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
                <Switch
                  {...looks}
                  size="small"
                  aria-label={`Use ${server.name}`}
                  checked={on}
                  onCheckedChange={(next) => turn(server.id, next)}
                />
              </div>
              <Reveal id={`${id}-${server.id}`} open={opened} still={still}>
                <div className="border-t border-(--btn-line) bg-(--btn-well)">
                  {(server.address || status === "failed") && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-(--in) py-2.5 text-[0.8125rem]">
                      <span className="grid min-w-0 flex-1 basis-40 gap-0.5">
                        {server.address && (
                          <span className="font-mono break-all text-(--btn-muted)">{server.address}</span>
                        )}
                        {status === "failed" && (
                          <span className="text-pretty text-(--btn-red)">{server.reason ?? "It does not answer."}</span>
                        )}
                      </span>
                      {status === "failed" && onReconnect && (
                        <Again run={() => onReconnect(server.id)}>
                          {(busy, start) => (
                            <Button {...looks} size="small" variant="soft" busy={busy} onClick={start}>
                              Try again
                            </Button>
                          )}
                        </Again>
                      )}
                    </div>
                  )}
                  <ul ref={onScreen} aria-label={`Tools of ${server.name}`} className="kazi-list m-0 list-none p-0">
                    {tools.map((tool) => (
                      <li
                        key={tool.name}
                        className="flex items-center gap-3 border-t border-(--btn-line) px-(--in) py-2.5 first:border-0 [div+ul>&]:first:border-t"
                      >
                        <div className="grid min-w-0 flex-1 gap-0.5">
                          <span
                            className={cn(
                              "truncate font-mono text-[0.8125rem] transition-colors duration-150",
                              !on && "text-(--btn-muted)",
                            )}
                          >
                            {tool.name}
                          </span>
                          {tool.description && (
                            <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{tool.description}</span>
                          )}
                        </div>
                        {note?.(tool)}
                        <Switch
                          {...looks}
                          size="small"
                          aria-label={`Use ${tool.name}`}
                          disabled={!on}
                          checked={on && !stopped.includes(`${server.id}/${tool.name}`)}
                          onCheckedChange={(next) => turn(`${server.id}/${tool.name}`, next)}
                        />
                      </li>
                    ))}
                  </ul>
                  {tools.length === 0 && status !== "failed" && (
                    <p className="px-(--in) py-6 text-center text-[0.8125rem] text-(--btn-muted)">It has no tools</p>
                  )}
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
      {servers.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
