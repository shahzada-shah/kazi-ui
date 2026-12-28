"use client";

import { onScreen } from "@/lib/on-screen";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { ConfirmPopover } from "../confirm-popover";
import { Input } from "../input";
import { Switch } from "../switch";
import { Textarea } from "../textarea";
import { fact } from "./button-parts";
import { dress, panel } from "./dress";
import { EditIcon, SearchIcon, TrashIcon } from "./signs";

export type MemoryItem = {
  id: string;
  text: string;
  /** What it is about. Those with the same word stand together. */
  category?: string;
  /** It is kept, and not used. */
  off?: boolean;
};

export type MemoryBaseProps<Item extends MemoryItem = MemoryItem> = Omit<
  ComponentProps<"section">,
  "children" | "title" | "onChange"
> &
  Look & {
    /** What stands over it. */
    title?: ReactNode;
    /** What is remembered, when you keep it yourself. */
    items?: readonly Item[];
    /** What is remembered at the start. */
    defaultItems?: readonly Item[];
    /** Runs with all of it after every change. */
    onItemsChange?: (items: readonly Item[]) => void;
    /** Leaves out the search. */
    hideSearch?: boolean;
    /** Only to look at. */
    readOnly?: boolean;
    /** What it says when there is nothing. */
    empty?: ReactNode;
    /** A panel with a line around it, or without one for inside a Dialog. */
    variant?: "card" | "plain";
  };

const NOTHING: readonly never[] = [];

export function MemoryBase<Item extends MemoryItem = MemoryItem>({
  title = "Memory",
  items,
  defaultItems = NOTHING,
  onItemsChange,
  hideSearch = false,
  readOnly = false,
  empty = "Nothing is remembered yet",
  variant = "card",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  groupEnd,
  detail,
  ...props
}: MemoryBaseProps<Item> & {
  /** Stands at the end of the name of a category. */
  groupEnd?: (category: string, items: readonly Item[], clear: () => void) => ReactNode;
  /** Stands under the words. */
  detail?: (item: Item) => ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useKept<readonly Item[]>(items, defaultItems, onItemsChange);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [said, setSaid] = useState("");
  const box = useRef<HTMLElement>(null);
  const wanted = query.trim().toLowerCase();
  const shown = kept.filter(({ text, category = "" }) => `${text} ${category}`.toLowerCase().includes(wanted));
  const groups = [...new Set(shown.map(({ category }) => category ?? ""))];
  const change = (id: string, next: Partial<MemoryItem>) =>
    setKept(kept.map((item) => (item.id === id ? { ...item, ...next } : item)));
  const backTo = (id: string) =>
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-edit="${CSS.escape(id)}"]`)?.focus());
  const save = () => {
    if (!editing) return;
    const text = editing.text.trim();
    if (text) change(editing.id, { text });
    setEditing(null);
    if (text) setSaid("Changed");
    backTo(editing.id);
  };
  const remove = (gone: readonly Item[]) => {
    setKept(kept.filter((item) => !gone.includes(item)));
    setSaid(gone.length === 1 ? `Forgot: ${gone[0].text}` : `Forgot ${gone.length} things`);
  };
  const used = kept.filter(({ off }) => !off).length;
  return (
    <section
      aria-label={typeof title === "string" ? title : "Memory"}
      {...props}
      ref={box}
      {...dress({ ...looks, className, style }, variant === "card" && panel, "w-full min-w-0 text-start text-sm")}
    >
      <div className={cn("grid gap-3", variant === "card" ? "p-4 pb-2" : "pb-2")}>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>
          {kept.length > 0 && (
            <span className="text-[0.8125rem] text-(--btn-muted)">
              <span className={fact}>{used}</span> of <span className={fact}>{kept.length}</span> used
            </span>
          )}
        </div>
        {!hideSearch && kept.length > 0 && (
          <Input
            {...looks}
            type="search"
            size="small"
            aria-label="Search what is remembered"
            placeholder="Search"
            icon={<SearchIcon />}
            clearable
            value={query}
            onValueChange={setQuery}
          />
        )}
      </div>
      {groups.map((category) => {
        const each = shown.filter((item) => (item.category ?? "") === category);
        return (
          <div
            key={category}
            role="group"
            aria-label={category || "Others"}
            className={cn("pb-2", variant === "card" && "px-4")}
          >
            {(category || groups.length > 1) && (
              <div className="flex min-h-8 items-center justify-between gap-3 text-[0.8125rem] text-(--btn-muted)">
                <span>{category || "Others"}</span>
                {!readOnly && groupEnd?.(category || "Others", each, () => remove(each))}
              </div>
            )}
            <ul ref={onScreen} className="kazi-list m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0">
              {each.map((item) => (
                <li key={item.id} className="border-t border-(--btn-line) py-2.5">
                  {editing?.id === item.id ? (
                    <div
                      className="grid gap-2"
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) save();
                        else if (event.key === "Escape") {
                          event.stopPropagation();
                          setEditing(null);
                          backTo(item.id);
                        }
                      }}
                    >
                      <Textarea
                        {...looks}
                        autoFocus
                        rows={2}
                        aria-label="What to remember"
                        value={editing.text}
                        onValueChange={(text) => setEditing({ id: item.id, text })}
                      />
                      <div className="flex justify-end gap-1.5">
                        <Button
                          {...looks}
                          size="small"
                          variant="quiet"
                          onClick={() => {
                            setEditing(null);
                            backTo(item.id);
                          }}
                        >
                          Cancel
                        </Button>
                        <Button {...looks} size="small" disabled={!editing.text.trim()} onClick={save}>
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-1">
                      <div className="min-w-0 flex-1 py-1.5 pe-2">
                        <p
                          className={cn(
                            "leading-normal text-pretty transition-colors duration-150",
                            item.off && "text-(--btn-muted)",
                          )}
                        >
                          {item.text}
                        </p>
                        {detail?.(item)}
                      </div>
                      {!readOnly && (
                        <>
                          <Button
                            {...looks}
                            size="small"
                            variant="quiet"
                            data-edit={item.id}
                            icon={<EditIcon />}
                            aria-label={`Change: ${item.text}`}
                            onClick={() => setEditing({ id: item.id, text: item.text })}
                          />
                          <ConfirmPopover
                            {...looks}
                            align="end"
                            danger
                            title="Forget this?"
                            description={item.text}
                            confirmLabel="Forget"
                            onConfirm={() => remove([item])}
                          >
                            <Button
                              {...looks}
                              size="small"
                              variant="quiet"
                              icon={<TrashIcon />}
                              aria-label={`Forget: ${item.text}`}
                            />
                          </ConfirmPopover>
                          <span className="ms-1 flex min-h-8 items-center">
                            <Switch
                              {...looks}
                              size="small"
                              aria-label={`Use: ${item.text}`}
                              checked={!item.off}
                              onCheckedChange={(on) => change(item.id, { off: !on })}
                            />
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {shown.length === 0 && (
        <p className="px-4 py-8 text-center text-(--btn-muted)">{kept.length ? "Nothing fits" : empty}</p>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
