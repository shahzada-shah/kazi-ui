"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { Nothing, SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";
import { SearchIcon } from "./signs";

export type ConnectableService = {
  id: string;
  name: string;
  /** What it brings. */
  description?: string;
  /** Its sign. Without one, it is its first letter. */
  icon?: ReactNode;
  connected?: boolean;
  /** Who it is connected as. */
  account?: string;
};
export type ServicesBaseProps<Service extends ConnectableService = ConnectableService> = SettingCardProps & {
  /** What can be connected. */
  services?: readonly Service[];
  /** Runs when people want to connect one. With a promise it waits. */
  onConnect?: (id: string) => void | Promise<unknown>;
  /** Runs when people take a connection away. */
  onDisconnect?: (id: string) => void | Promise<unknown>;
  /** Leaves out the search. */
  hideSearch?: boolean;
  /** The most it is high, such as `24rem`. It scrolls after that. */
  maxHeight?: string;
};

const NOTHING: readonly never[] = [];

function Row<Service extends ConnectableService>({
  service,
  looks,
  onConnect,
  onDisconnect,
  tools,
  under,
  onSaid,
}: {
  service: Service;
  looks: Pick<SettingCardProps, "accent" | "theme" | "motion" | "corners">;
  onSaid: (words: string) => void;
  tools?: (service: Service, on: boolean) => ReactNode;
  under?: (service: Service, on: boolean) => ReactNode;
} & Pick<ServicesBaseProps, "onConnect" | "onDisconnect">) {
  const [own, setOwn] = useState<boolean | null>(null);
  const [given, setGiven] = useState(service.connected);
  if (given !== service.connected) {
    setGiven(service.connected);
    setOwn(null);
  }
  const { busy, failed, ask } = useAsk();
  const on = own ?? service.connected ?? false;
  const { name } = service;
  return (
    <li className={settingRow}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-[min(0.5rem,var(--btn-corner))] border border-(--btn-line) font-medium [&_svg]:size-4.5"
        >
          {service.icon ?? name.slice(0, 1)}
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex flex-wrap items-center gap-x-2.5">
            <span className="font-medium">{name}</span>
            {on && (
              <Badge {...looks} size="small" variant="plain" dot tone="success">
                Connected
              </Badge>
            )}
          </span>
          {failed ? (
            <span role="alert" className="text-[0.8125rem] text-(--btn-red)">
              That did not work. Try again.
            </span>
          ) : (
            (service.description || (on && service.account)) && (
              <span className="text-[0.8125rem] text-pretty text-(--btn-muted)">
                {on && service.account ? service.account : service.description}
              </span>
            )
          )}
        </div>
        {tools?.(service, on)}
        {on ? (
          onDisconnect && (
            <ConfirmPopover
              {...looks}
              danger
              title={`Disconnect ${name}?`}
              description="Nothing comes from it any more."
              confirmLabel="Disconnect"
              onConfirm={async () => {
                await onDisconnect(service.id);
                setOwn(false);
                onSaid(`Disconnected ${name}`);
              }}
            >
              <Button {...looks} size="small" variant="quiet" className="-me-2" aria-label={`Disconnect ${name}`}>
                Disconnect
              </Button>
            </ConfirmPopover>
          )
        ) : (
          <Button
            {...looks}
            size="small"
            variant="soft"
            busy={busy}
            aria-label={`Connect ${name}`}
            onClick={() =>
              void ask<unknown>(
                () => onConnect?.(service.id),
                () => {
                  setOwn(true);
                  onSaid(`Connected ${name}`);
                },
              )
            }
          >
            Connect
          </Button>
        )}
      </div>
      {under?.(service, on)}
    </li>
  );
}

export function ServicesBase<Service extends ConnectableService = ConnectableService>({
  title = "Connections",
  services = NOTHING,
  onConnect,
  onDisconnect,
  hideSearch = false,
  maxHeight = "28rem",
  groupOf,
  tools,
  under,
  ...props
}: ServicesBaseProps<Service> & {
  /** Which group one belongs to. */
  groupOf?: (service: Service) => string | undefined;
  tools?: (service: Service, on: boolean) => ReactNode;
  under?: (service: Service, on: boolean) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [query, setQuery] = useState("");
  const [said, setSaid] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = services.filter(({ name, description = "" }) =>
    words.every((word) => `${name} ${description}`.toLowerCase().includes(word)),
  );
  const groups = new Map<string, Service[]>();
  for (const service of shown) {
    const group = groupOf?.(service) ?? "";
    groups.set(group, [...(groups.get(group) ?? []), service]);
  }
  return (
    <SettingCard {...props} title={title} name="Connections" said={said || (query ? `${shown.length} found` : "")}>
      {!hideSearch && services.length > 0 && (
        <div className={cn(settingRow, "py-2.5")}>
          <Input
            {...looks}
            type="search"
            size="small"
            aria-label="Search connections"
            placeholder="Search"
            icon={<SearchIcon />}
            clearable
            value={query}
            onValueChange={(next) => {
              setQuery(next);
              setSaid("");
            }}
          />
        </div>
      )}
      <div className="overflow-y-auto [scrollbar-width:thin]" style={{ maxHeight }}>
        {[...groups].map(([group, list]) => (
          <section key={group} aria-label={group || undefined}>
            {group && (
              <h4 className="border-t border-(--btn-line) bg-(--btn-well) px-(--in) py-2 text-[0.8125rem] font-medium text-(--btn-muted)">
                {group}
              </h4>
            )}
            <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
              {list.map((service) => (
                <Row key={service.id} {...{ service, looks, onConnect, onDisconnect, tools, under }} onSaid={setSaid} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {shown.length === 0 && (
        <Nothing>{services.length ? `Nothing is called “${query}”` : "There is nothing to connect yet"}</Nothing>
      )}
    </SettingCard>
  );
}
