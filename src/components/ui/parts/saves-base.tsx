"use client";

import { onScreen } from "@/lib/on-screen";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Timestamp } from "../timestamp";
import { Nothing, SettingCard, type SettingCardProps } from "./setting-parts";

export type Checkpoint = {
  id: string;
  /** What was done until then. */
  label: string;
  date?: Date | string | number;
  /** A few words more, such as "3 files changed". */
  detail?: ReactNode;
};
export type SavesBaseProps<Point extends Checkpoint = Checkpoint> = SettingCardProps & {
  /** What was kept, the last one first. */
  points?: readonly Point[];
  /** The id of where it is now. Left out, it is the first. */
  current?: string;
  /** Goes back to one. With a promise it waits. */
  onRestore?: (id: string) => void | Promise<unknown>;
  /** What going back does, for the question before it. */
  warning?: ReactNode;
  /** Something to do, such as a Button that keeps one more. */
  action?: ReactNode;
};

const NOTHING: readonly never[] = [];

export function SavesBase<Point extends Checkpoint = Checkpoint>({
  title = "Checkpoints",
  points = NOTHING,
  current,
  onRestore,
  warning = "What came after it is no longer in use.",
  action,
  tools,
  under,
  ...props
}: SavesBaseProps<Point> & {
  tools?: (point: Point, now: Point | undefined) => ReactNode;
  under?: (point: Point, now: Point | undefined) => ReactNode;
}) {
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [own, setOwn] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const here = current ?? own ?? points[0]?.id;
  const now = points.find(({ id }) => id === here);
  return (
    <SettingCard {...props} title={title} name="Checkpoints" said={said} end={action}>
      <ol ref={onScreen} className="kazi-list m-0 list-none border-t border-(--btn-line) px-(--in) py-4">
        {points.map((point, index) => {
          const on = point.id === here;
          return (
            <li
              key={point.id}
              aria-current={on || undefined}
              className="group relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0"
            >
              {index < points.length - 1 && (
                <span aria-hidden className="absolute start-[0.46875rem] top-4 -bottom-1.5 w-px bg-(--btn-line)" />
              )}
              <span aria-hidden className="grid h-5 place-items-center">
                <span
                  className={cn(
                    "size-2 rounded-full transition-colors duration-200",
                    on ? "bg-(--btn-live)" : "border border-(--btn-faint) bg-(--btn-panel)",
                  )}
                />
              </span>
              <div className="grid min-w-0 gap-2">
                <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                  <div className="grid min-w-0 flex-1 basis-40 gap-0.5">
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                      <span className="min-w-0 text-pretty">{point.label}</span>
                      {on && (
                        <Badge {...looks} size="small">
                          Now
                        </Badge>
                      )}
                    </span>
                    <span className="flex flex-wrap gap-x-3 text-[0.8125rem] text-(--btn-muted)">
                      {point.date !== undefined && (
                        <Timestamp {...looks} value={point.date} className="text-(--btn-muted)" />
                      )}
                      {point.detail && <span>{point.detail}</span>}
                    </span>
                  </div>
                  {!on && (tools || onRestore) && (
                    <div className="flex gap-1">
                      {tools?.(point, now)}
                      {onRestore && (
                        <ConfirmPopover
                          {...looks}
                          title={`Go back to “${point.label}”?`}
                          description={warning}
                          confirmLabel="Go back"
                          onConfirm={async () => {
                            await onRestore(point.id);
                            setOwn(point.id);
                            setSaid(`Went back to ${point.label}`);
                          }}
                        >
                          <Button {...looks} size="small" variant="soft" aria-label={`Restore ${point.label}`}>
                            Restore
                          </Button>
                        </ConfirmPopover>
                      )}
                    </div>
                  )}
                </div>
                {!on && under?.(point, now)}
              </div>
            </li>
          );
        })}
      </ol>
      {points.length === 0 && <Nothing>Nothing was kept yet</Nothing>}
    </SettingCard>
  );
}
