"use client";

import { onScreen } from "@/lib/on-screen";
import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Switch } from "../switch";
import { Timestamp } from "../timestamp";
import { fact, lineInside, useStill } from "./button-parts";
import { Reveal } from "./reveal";
import { Nothing, SettingCard, settingRow, type SettingCardProps } from "./setting-parts";
import { ChevronRightIcon } from "./signs";

export type WebhookDelivery = {
  id: string;
  /** What it told, such as `ticket.sold`. */
  event: string;
  /** What came back, such as 200. Left out, nothing came back. */
  code?: number;
  /** How long it took, in milliseconds. */
  ms?: number;
  date: Date | string | number;
};
export type WebhookEndpoint<Delivery extends WebhookDelivery = WebhookDelivery> = {
  id: string;
  url: string;
  /** What it hears of. */
  events?: readonly string[];
  /** Whether what it was told arrived lately. */
  status?: "working" | "failing";
  /** What it was told, the last one first. */
  deliveries?: readonly Delivery[];
};

export type WebhooksBaseProps<Delivery extends WebhookDelivery = WebhookDelivery> = SettingCardProps & {
  /** The addresses that are told. */
  endpoints?: readonly WebhookEndpoint<Delivery>[];
  /** The ids that are switched off, when you keep them yourself. */
  paused?: readonly string[];
  /** The ids that are switched off at the start. */
  defaultPaused?: readonly string[];
  /** Runs with the ids that are switched off. */
  onPausedChange?: (ids: readonly string[]) => void;
  /** The ids that are open at the start. */
  defaultOpen?: readonly string[];
  /** Something to do, such as a Button that adds one. */
  action?: ReactNode;
  /** What it says when there are none. */
  empty?: ReactNode;
};

const NOTHING: readonly never[] = [];
export const arrived = (code?: number) => code !== undefined && code >= 200 && code < 300;

export function WebhooksBase<Delivery extends WebhookDelivery = WebhookDelivery>({
  title = "Webhooks",
  endpoints = NOTHING,
  paused,
  defaultPaused = NOTHING,
  onPausedChange,
  defaultOpen = NOTHING,
  action,
  empty = "No address is told yet",
  row,
  tools,
  ...props
}: WebhooksBaseProps<Delivery> & {
  /** Draws one delivery in its own way. It gets what is drawn without it. */
  row?: (delivery: Delivery, endpoint: WebhookEndpoint<Delivery>, face: ReactNode) => ReactNode;
  /** Stands over the deliveries of an address. */
  tools?: (endpoint: WebhookEndpoint<Delivery>) => ReactNode;
}) {
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [off, setOff] = useKept(paused, defaultPaused, onPausedChange);
  const [open, setOpen] = useState(defaultOpen);
  return (
    <SettingCard {...props} title={title} name="Webhooks" end={action}>
      <ul ref={onScreen} className="kazi-list m-0 list-none p-0">
        {endpoints.map((endpoint) => {
          const { url, events = NOTHING, status = "working", deliveries = NOTHING } = endpoint;
          const opened = open.includes(endpoint.id);
          const stopped = off.includes(endpoint.id);
          return (
            <li key={endpoint.id} className="border-t border-(--btn-line)">
              <div className="flex items-center gap-3 pe-(--in)">
                <button
                  type="button"
                  aria-expanded={opened}
                  aria-controls={`${id}-${endpoint.id}`}
                  onClick={() => setOpen(opened ? open.filter((one) => one !== endpoint.id) : [...open, endpoint.id])}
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
                    <span className="truncate font-mono text-[0.8125rem] font-medium" title={url}>
                      {url}
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-(--btn-muted)">
                      <Badge
                        {...looks}
                        size="small"
                        variant="plain"
                        dot
                        tone={stopped ? "neutral" : status === "working" ? "success" : "danger"}
                      >
                        {stopped ? "Off" : status === "working" ? "Working" : "Failing"}
                      </Badge>
                      <span className="min-w-0 break-words">{events.join(", ") || "Every event"}</span>
                    </span>
                  </span>
                </button>
                <Switch
                  {...looks}
                  size="small"
                  aria-label={`Tell ${url}`}
                  checked={!stopped}
                  onCheckedChange={(on) =>
                    setOff(on ? off.filter((one) => one !== endpoint.id) : [...off, endpoint.id])
                  }
                />
              </div>
              <Reveal id={`${id}-${endpoint.id}`} open={opened} still={still}>
                <div className="border-t border-(--btn-line) bg-(--btn-well)">
                  {tools?.(endpoint)}
                  {deliveries.length === 0 && (
                    <p className="px-(--in) py-6 text-center text-[0.8125rem] text-(--btn-muted)">
                      Nothing was sent yet
                    </p>
                  )}
                  <ul ref={onScreen} aria-label={`Sent to ${url}`} className="kazi-list m-0 list-none p-0">
                    {deliveries.map((delivery) => {
                      const { code, event, ms, date } = delivery;
                      const face = (
                        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[0.8125rem]">
                          <span
                            className={cn(
                              "w-9 shrink-0",
                              fact,
                              arrived(code) ? "text-(--btn-muted)" : "text-(--btn-red)",
                            )}
                          >
                            <span className="sr-only">{arrived(code) ? "Arrived, " : "Failed, "}</span>
                            {code ?? "None"}
                          </span>
                          <span className="min-w-0 flex-1 truncate font-mono">{event}</span>
                          {ms !== undefined && (
                            <span className={cn("text-(--btn-muted)", fact)}>{ms.toLocaleString("en-US")} ms</span>
                          )}
                          <Timestamp {...looks} value={date} note={!row} className="text-(--btn-muted)" />
                        </span>
                      );
                      return (
                        <li key={delivery.id} className="border-t border-(--btn-line) first:border-0">
                          {row ? (
                            row(delivery, endpoint, face)
                          ) : (
                            <div className={cn(settingRow, "border-0 py-2.5")}>{face}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
      {endpoints.length === 0 && <Nothing>{empty}</Nothing>}
    </SettingCard>
  );
}
