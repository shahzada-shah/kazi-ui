"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Input } from "../input";
import { Switch } from "../switch";
import { fact } from "./button-parts";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { SearchIcon } from "./signs";

export type FeatureFlag = {
  id: string;
  /** Its name in your code, such as `new-checkout`. */
  name: string;
  /** What it does, in one line. */
  description?: string;
  /** Whether it is on. */
  on?: boolean;
  /** Where it is on, such as `Production`. */
  environments?: readonly string[];
  /** For how many people it is on, from 0 to 100. Left out, it is all of them. */
  rollout?: number;
  /** Cannot be changed here. */
  locked?: boolean;
};
export type FlagsBaseProps<Flag extends FeatureFlag = FeatureFlag> = SettingCardProps & {
  /** The flags. */
  flags?: readonly Flag[];
  /** Runs when one is turned on or off. With a promise it waits, and goes back when that failed. */
  onFlagChange?: (id: string, on: boolean) => void | Promise<unknown>;
  /** What the search field says, or `false` for none. */
  search?: string | false;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];

export function FlagsBase<Flag extends FeatureFlag>({
  title = "Feature flags",
  flags = NOTHING,
  onFlagChange,
  search = "Search flags",
  empty = "No flags yet",
  value,
  under,
  ...props
}: FlagsBaseProps<Flag> & {
  /** Stands in place of how many people get it. */
  value?: (flag: Flag) => ReactNode;
  /** Stands under a row. */
  under?: (flag: Flag) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [asked, setAsked] = useState("");
  // What someone just pressed, until your app says the same.
  const [waits, setWaits] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [failed, setFailed] = useState("");
  const [said, setSaid] = useState("");
  const words = asked.trim().toLowerCase();
  const shown = flags.filter(({ name, description = "" }) => `${name} ${description}`.toLowerCase().includes(words));
  const forget = (id: string) => setWaits((now) => new Map([...now].filter(([each]) => each !== id)));
  async function turn(flag: Flag, on: boolean) {
    setFailed("");
    setWaits((now) => new Map(now).set(flag.id, on));
    try {
      await onFlagChange?.(flag.id, on);
      setSaid(`${flag.name} is ${on ? "on" : "off"}`);
    } catch {
      setFailed(flag.id);
    }
    forget(flag.id);
  }
  return (
    <SettingCard {...props} title={title} name="Feature flags" said={said}>
      {search && flags.length > 0 && (
        <div className="px-(--in) pb-4">
          <Input
            {...looks}
            type="search"
            size="small"
            icon={<SearchIcon />}
            clearable
            aria-label={search}
            placeholder={search}
            value={asked}
            onValueChange={setAsked}
          />
        </div>
      )}
      <ul ref={onScreen} role="list" className="kazi-list m-0 list-none p-0">
        {shown.map((flag) => {
          const { id, name, description, environments = [], rollout = 100, locked } = flag;
          const on = waits.get(id) ?? Boolean(flag.on);
          return (
            <li key={id} className={settingRow}>
              <div className="flex items-start gap-4">
                <div className="grid min-w-0 flex-1 gap-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className={cn("wrap-anywhere", fact, "text-[0.8125rem] font-medium text-(--btn-text)")}>
                      {name}
                    </span>
                    {environments.map((each) => (
                      <Badge {...looks} key={each} size="small" variant="outline">
                        {each}
                      </Badge>
                    ))}
                  </span>
                  {description && (
                    <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">{description}</span>
                  )}
                  {failed === id && (
                    <span role="alert" className="text-[0.8125rem] text-(--btn-red)">
                      That did not work. Try again.
                    </span>
                  )}
                </div>
                {value?.(flag) ?? (
                  <span className={cn("w-[5ch] pt-0.5 text-end text-(--btn-muted)", fact, !on && "opacity-50")}>
                    <span className="sr-only">On for </span>
                    {rollout}%
                  </span>
                )}
                <Switch
                  {...looks}
                  size="small"
                  aria-label={name}
                  className="w-fit"
                  checked={on}
                  busy={waits.has(id)}
                  disabled={locked || !onFlagChange}
                  onCheckedChange={(next) => void turn(flag, next)}
                />
              </div>
              {under?.(flag)}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <Nothing>{flags.length ? `No flag fits "${asked.trim()}"` : empty}</Nothing>}
    </SettingCard>
  );
}
