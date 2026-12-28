"use client";

import { useId, useRef, useState, type ComponentProps, type DragEvent, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { useReflow } from "@/hooks/use-reflow";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { RangeSlider } from "../range-slider";
import { fact, useStill } from "./button-parts";
import { Thumb } from "./cart-base";
import { dress } from "./dress";
import { CloseIcon, PlusIcon } from "./signs";

export type ImageReference = {
  id: string;
  /** The address of the picture. */
  picture: string;
  /** What it is called. */
  name: string;
  /** How much it counts, from 0 to 1. */
  weight: number;
};
export type ReferencesBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue"> &
  Look & {
    /** The pictures, when you keep them yourself. */
    value?: readonly ImageReference[];
    /** The pictures at the start. */
    defaultValue?: readonly ImageReference[];
    /** Runs with all of them on every change. */
    onValueChange?: (value: readonly ImageReference[]) => void;
    /** Runs with the pictures people chose. Give them back with an address, and they are added. */
    onAdd?: (files: readonly File[]) => readonly ImageReference[] | Promise<readonly ImageReference[]> | void;
    /** The most there can be. */
    max?: number;
    /** What they are, for screen readers. */
    label?: string;
    /** The words on the small parts. */
    labels?: Partial<typeof words>;
    /** Off: they can be seen, and not used. */
    disabled?: boolean;
  };

const words = {
  weight: "Weight",
  remove: "Remove",
  add: "Add a picture",
  full: "No more fit",
  failed: "That did not work. Try again.",
  drop: "Drop it here",
};
const NONE: readonly ImageReference[] = [];
/** A local address for each file, for when nobody else gives one. */
const own = (files: readonly File[]): ImageReference[] =>
  files.map((file, index) => ({
    id: `${file.name}-${file.lastModified}-${index}`,
    name: file.name,
    picture: URL.createObjectURL(file),
    weight: 0.5,
  }));

export type ReferencesParts = {
  /** Shows the weight as a number. */
  numbers?: boolean;
  /** Before the button that takes one away. */
  tools?: (
    item: ImageReference,
    index: number,
    all: readonly ImageReference[],
    set: (next: readonly ImageReference[], said: string) => void,
  ) => ReactNode;
};

export function ReferencesBase({
  value,
  defaultValue = NONE,
  onValueChange,
  onAdd,
  max = 4,
  label = "Pictures to go by",
  labels,
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  parts,
  ...props
}: ReferencesBaseProps & { parts?: ReferencesParts }) {
  const say = { ...words, ...labels };
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const list = useRef<HTMLUListElement>(null);
  const [kept, setKept] = useKept(value, defaultValue, onValueChange);
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  const [over, setOver] = useState(false);
  const [said, setSaid] = useState("");
  useReflow(list, !still);
  const room = max - kept.length;
  const set = (next: readonly ImageReference[], what: string) => {
    setKept(next);
    setSaid(what);
  };
  async function add(all: FileList | null) {
    const files = [...(all ?? [])].filter((file) => file.type.startsWith("image/")).slice(0, room);
    if (!files.length || disabled) return;
    setState("busy");
    try {
      const more = (await onAdd?.(files)) ?? own(files);
      const known = new Set(kept.map((each) => each.id));
      set([...kept, ...more.filter((each) => !known.has(each.id))], files.map((file) => file.name).join(", "));
      setState("ready");
    } catch {
      setState("failed");
    }
  }
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    void add(event.dataTransfer.files);
  };
  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      {...dress(
        { ...looks, className, style },
        "grid w-full min-w-0 gap-2 text-start text-sm",
        disabled && "opacity-50",
      )}
    >
      <ul ref={list} role="list" className="relative m-0 grid list-none gap-2 p-0 empty:hidden">
        {kept.map((item, index) => (
          <li
            key={item.id}
            data-flow={item.id}
            className="flex min-w-0 items-center gap-3 rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) bg-(--btn-panel) p-2"
          >
            <Thumb src={item.picture} className="size-12" />
            <div className="grid min-w-0 flex-1 gap-1">
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="truncate font-medium" title={item.name}>
                  {item.name}
                </span>
                {parts?.numbers && (
                  <span className={cn("ms-auto text-[0.8125rem] text-(--btn-muted)", fact)}>
                    {Math.round(item.weight * 100)}%
                  </span>
                )}
              </span>
              <RangeSlider
                {...looks}
                size="small"
                hideValue
                aria-label={`${say.weight}: ${item.name}`}
                disabled={disabled}
                min={0}
                max={1}
                step={0.05}
                format={(now) => `${Math.round(now * 100)}%`}
                value={item.weight}
                onValueChange={(weight) =>
                  setKept(kept.map((each) => (each.id === item.id ? { ...each, weight } : each)))
                }
              />
            </div>
            <span className="flex shrink-0">
              {parts?.tools?.(item, index, kept, set)}
              <Button
                {...looks}
                size="small"
                variant="quiet"
                disabled={disabled}
                aria-label={`${say.remove} ${item.name}`}
                icon={<CloseIcon />}
                onClick={() => {
                  set(
                    kept.filter((each) => each.id !== item.id),
                    `${say.remove}: ${item.name}`,
                  );
                  document.getElementById(`${id}-add`)?.focus();
                }}
              />
            </span>
          </li>
        ))}
      </ul>
      <label
        onDragOver={(event) => {
          if (room > 0 && !disabled) {
            event.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={cn(
          "relative flex min-h-12 items-center justify-center gap-2 rounded-[min(0.75rem,var(--btn-corner))] border border-dashed px-4 font-medium transition-colors duration-150 has-focus-visible:outline-1 has-focus-visible:outline-offset-1 has-focus-visible:outline-(--btn-muted) has-focus-visible:outline-solid",
          over ? "border-(--btn-live) bg-(--btn-soft)" : "border-(--btn-faint)",
          room > 0 && !disabled ? "cursor-pointer hover:bg-(--btn-soft)" : "cursor-default text-(--btn-muted)",
        )}
      >
        <PlusIcon aria-hidden className={cn("size-4 text-(--btn-muted)", room <= 0 && "hidden")} />
        <span>{room <= 0 ? say.full : over ? say.drop : say.add}</span>
        <span className={cn("text-[0.75rem] font-normal text-(--btn-muted)", fact)}>
          {kept.length} / {max}
        </span>
        <input
          id={`${id}-add`}
          type="file"
          accept="image/*"
          multiple
          aria-label={say.add}
          aria-describedby={`${id}-note`}
          disabled={disabled || room <= 0 || state === "busy"}
          onChange={(event) => {
            void add(event.target.files);
            event.target.value = "";
          }}
          className="absolute inset-0 size-full cursor-[inherit] opacity-0 file:cursor-[inherit]"
        />
      </label>
      <p id={`${id}-note`} role="status" className="text-[0.8125rem] text-(--btn-red) empty:hidden">
        {state === "failed" ? say.failed : ""}
      </p>
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
