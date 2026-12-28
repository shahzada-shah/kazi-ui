"use client";

import { onScreen } from "@/lib/on-screen";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { fact } from "./button-parts";
import { money } from "./money";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { StateMark } from "./state-mark";

export type FleetState = "review" | "failed" | "running" | "done";
export type FleetAgent = {
  id: string;
  name: string;
  /** What it works on. */
  task?: string;
  /** How it stands. The first two need a person. */
  state: FleetState;
  /** More in a few words, such as what it asks, or why it failed. */
  detail?: string;
  /** What it cost so far. */
  spend?: number;
  /** A sign in place of the usual one. */
  icon?: ReactNode;
};
export type FleetBaseProps<Agent extends FleetAgent = FleetAgent> = SettingCardProps & {
  /** The agents. They are put in groups by how they stand. */
  agents?: readonly Agent[];
  /** Opens what an agent asks. */
  onReview?: (id: string) => void;
  /** Starts an agent again that failed. */
  onRetry?: (id: string) => void;
  /** What the spend is in, such as `USD`. */
  currency?: string;
  /** How numbers are written, such as `de-DE`. */
  locale?: string;
  /** What it says when there are none. */
  empty?: ReactNode;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  person: "Needs a person",
  running: "Running",
  done: "Done",
  review: "Review",
  retry: "Try again",
  asks: "Waits for you",
  failed: "Failed",
  works: "At work",
  finished: "Finished",
  spent: "spent",
};
const NOTHING: readonly never[] = [];
const marks = { review: "waiting", failed: "failed", running: "current", done: "done" } as const;

export function FleetBase<Agent extends FleetAgent>({
  title = "Agents",
  agents = NOTHING,
  onReview,
  onRetry,
  currency = "USD",
  locale = "en-US",
  empty = "No agents yet",
  labels,
  over,
  spent,
  none,
  under,
  ...props
}: FleetBaseProps<Agent> & {
  /** Over the groups. */
  over?: ReactNode;
  /** Stands in place of what an agent cost. */
  spent?: (agent: Agent, pay: (value: number) => string) => ReactNode;
  /** What it says instead when there are none. */
  none?: ReactNode;
  /** Stands under a row. */
  under?: (agent: Agent, pay: (value: number) => string) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const pay = (value: number) => money(value, currency, locale, true);
  const total = agents.reduce((sum, { spend = 0 }) => sum + spend, 0);
  const states = { review: say.asks, failed: say.failed, running: say.works, done: say.finished };
  const groups = [
    { name: say.person, agents: agents.filter(({ state }) => state === "review" || state === "failed") },
    { name: say.running, agents: agents.filter(({ state }) => state === "running") },
    { name: say.done, agents: agents.filter(({ state }) => state === "done") },
  ].filter((group) => group.agents.length);
  return (
    <SettingCard
      {...props}
      title={title}
      name="Agents"
      end={
        total > 0 && (
          <span className="text-[0.8125rem] text-(--btn-muted)">
            <span className={cn("text-(--btn-text)", fact)}>{pay(total)}</span> {say.spent}
          </span>
        )
      }
    >
      {over}
      {groups.map((group) => (
        <section key={group.name} aria-label={group.name}>
          <h4 className="flex items-center gap-2 border-t border-(--btn-line) bg-(--btn-well) px-(--in) py-2 text-[0.8125rem] font-medium text-(--btn-muted)">
            {group.name}
            <span className={cn("text-[0.75rem]", fact)}>{group.agents.length}</span>
          </h4>
          <ul ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
            {group.agents.map((agent) => (
              <li key={agent.id} className={cn(settingRow, "py-3")}>
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar
                    {...looks}
                    aria-hidden
                    name={agent.name}
                    icon={agent.icon}
                    size={32}
                    className="mt-0.5 shrink-0"
                  />
                  <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-1.5">
                    <div className="grid min-w-0 flex-1 basis-44 gap-0.5">
                      <p className="flex min-w-0 flex-wrap gap-x-2">
                        <span className="font-medium">{agent.name}</span>
                        {agent.task && <span className="min-w-0 truncate text-(--btn-muted)">{agent.task}</span>}
                      </p>
                      <p className="flex min-w-0 items-start gap-1.5 text-[0.8125rem] text-(--btn-muted)">
                        <StateMark state={marks[agent.state]} className="mt-0.5 shrink-0 scale-90" />
                        <span className={cn("min-w-0 text-pretty", agent.state === "failed" && "text-(--btn-red)")}>
                          {states[agent.state]}
                          {agent.detail && (
                            <span className={cn(agent.state !== "failed" && "text-(--btn-muted)")}>
                              : {agent.detail}
                            </span>
                          )}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1.5">
                      {spent?.(agent, pay) ??
                        (agent.spend !== undefined && (
                          <span className={cn("pt-1 text-(--btn-muted)", fact)}>{pay(agent.spend)}</span>
                        ))}
                      {agent.state === "review" && onReview && (
                        <Button
                          {...looks}
                          size="small"
                          aria-label={`${say.review}: ${agent.name}`}
                          onClick={() => onReview(agent.id)}
                        >
                          {say.review}
                        </Button>
                      )}
                      {agent.state === "failed" && onRetry && (
                        <Button
                          {...looks}
                          size="small"
                          variant="soft"
                          aria-label={`${say.retry}: ${agent.name}`}
                          onClick={() => onRetry(agent.id)}
                        >
                          {say.retry}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                {under?.(agent, pay)}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.length === 0 && <Nothing>{none ?? empty}</Nothing>}
    </SettingCard>
  );
}
