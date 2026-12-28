"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Input } from "../input";
import { SettingCard, Nothing, type SettingCardProps } from "./setting-parts";

export type DocumentField = {
  id: string;
  label: string;
  /** What was read. */
  value?: string;
  /** Where it stands on the page, in parts of 100 of the page. */
  box?: { x: number; y: number; width: number; height: number };
  /** How sure the reader is, from 0 to 1. */
  confidence?: number;
};
export type ExtractedBaseProps = SettingCardProps & {
  /** What was read from it. */
  fields?: readonly DocumentField[];
  /** The page: the address of a picture, or anything you draw. Sizes in `cqw` grow with it. */
  page?: string | ReactNode;
  /** What the page is, for screen readers. */
  pageLabel?: string;
  /** What stands in the fields, by their ids, when you keep it yourself. */
  values?: Readonly<Record<string, string>>;
  /** Runs with all of it after every correction. */
  onValuesChange?: (values: Readonly<Record<string, string>>) => void;
  /** Below this, a field asks people to look at it. */
  sure?: number;
  /** Something to do at the foot, such as a Button that keeps it. */
  action?: ReactNode;
};

const NOTHING: readonly never[] = [];

export function ExtractedBase({
  title = "Fields",
  fields = NOTHING,
  page,
  pageLabel = "The page",
  values,
  onValuesChange,
  sure = 0.8,
  action,
  box,
  onNear,
  onKeys,
  tools,
  ...props
}: ExtractedBaseProps & {
  /** The part that scrolls, with the page in it. */
  box?: RefObject<HTMLDivElement | null>;
  /** Runs when another field is at hand. */
  onNear?: (field: DocumentField) => void;
  onKeys?: (event: KeyboardEvent<HTMLElement>, near: string | null) => void;
  tools?: ReactNode;
}) {
  const id = useId();
  const own = useRef<HTMLDivElement>(null);
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const [near, setNear] = useState<string | null>(null);
  const [now, setNow] = useKept<Readonly<Record<string, string>>>(
    values,
    Object.fromEntries(fields.map((field) => [field.id, field.value ?? ""])),
    onValuesChange,
  );
  const textOf = (field: DocumentField) => now[field.id] ?? field.value ?? "";
  const doubt = fields.filter((field) => (field.confidence ?? 1) < sure && textOf(field) === (field.value ?? ""));
  const asks = fields.some(({ confidence = 1 }) => confidence < sure);
  const go = (field: DocumentField) => {
    setNear(field.id);
    onNear?.(field);
  };
  return (
    <SettingCard
      {...props}
      title={title}
      name="Fields"
      className={cn("@container", props.className)}
      end={tools}
      foot={
        (action || asks) && (
          <>
            <p className="min-w-0 flex-1 text-[0.8125rem] text-(--btn-muted)">
              {doubt.length ? `${doubt.length} to look at` : asks ? "Nothing left to look at" : ""}
            </p>
            {action}
          </>
        )
      }
    >
      {fields.length === 0 ? (
        <Nothing>Nothing was read from it</Nothing>
      ) : (
        <div className="grid border-t border-(--btn-line) @xl:grid-cols-2">
          <div
            ref={box ?? own}
            role="region"
            aria-label={pageLabel}
            tabIndex={0}
            className="max-h-80 min-w-0 overflow-auto bg-(--btn-well) p-4 outline-none [scrollbar-width:thin] focus-visible:outline-1 focus-visible:-outline-offset-3 focus-visible:outline-(--btn-muted) @xl:order-last @xl:max-h-[32rem] @xl:border-s @xl:border-(--btn-line)"
          >
            <div className="relative mx-auto max-w-lg overflow-hidden [container-type:inline-size] rounded-[min(0.5rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel)">
              {/* A page can come from anywhere, so its size is not known. */}
              {typeof page === "string" ? <img src={page} alt={pageLabel} className="block w-full" /> : page}
              {fields.map((field) => {
                if (!field.box) return null;
                const { x, y, width, height } = field.box;
                const on = near === field.id;
                return (
                  <button
                    key={field.id}
                    type="button"
                    tabIndex={-1}
                    data-place={field.id}
                    aria-label={`Go to ${field.label}`}
                    onClick={() => document.getElementById(`${id}-${field.id}`)?.focus()}
                    style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}
                    className={cn(
                      "absolute cursor-pointer rounded-[0.25rem] border transition-[border-color,background-color] duration-200",
                      on
                        ? "border-(--btn-live) bg-[color-mix(in_oklab,var(--btn-tone)_12%,transparent)]"
                        : "border-(--btn-faint) hover:border-(--btn-muted)",
                      field.box && !on && "border-dashed",
                    )}
                  />
                );
              })}
            </div>
          </div>
          <div
            role="group"
            aria-label="What was read"
            onKeyDown={(event) => onKeys?.(event, near)}
            className="grid min-w-0 content-start gap-4 border-t border-(--btn-line) px-5 py-4 @xl:max-h-[32rem] @xl:overflow-y-auto @xl:border-t-0 @xl:[scrollbar-width:thin]"
          >
            {fields.map((field) => {
              const text = textOf(field);
              const changed = text !== (field.value ?? "");
              const unsure = !changed && (field.confidence ?? 1) < sure;
              return (
                <Input
                  key={field.id}
                  {...looks}
                  id={`${id}-${field.id}`}
                  size="small"
                  autoComplete="off"
                  label={field.label}
                  value={text}
                  onFocus={() => go(field)}
                  onValueChange={(next) => setNow({ ...now, [field.id]: next })}
                  hint={unsure ? "Look at this one. It was hard to read." : undefined}
                  end={
                    changed ? (
                      <Badge {...looks} size="small">
                        Corrected
                      </Badge>
                    ) : unsure ? (
                      <Badge {...looks} size="small" tone="warning">
                        Not sure
                      </Badge>
                    ) : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      )}
    </SettingCard>
  );
}
