"use client";

import { cn } from "@/lib/cn";
import { PickBase, type PickBaseProps } from "./parts/pick-base";
import { CheckIcon } from "./parts/signs";

export type Swatch = {
  /** What the color or the finish is called. It is always said, since a color alone says nothing to everyone. */
  name: string;
  /** What you get when it is picked. Left out, it is the name. */
  value?: string;
  /** The color, as CSS writes it. Two colors are shown as halves. */
  color?: string | readonly [string, string];
  /** A picture of a finish, such as wood or cloth. */
  image?: string;
  /** Shows it with a line through it, and it cannot be picked. */
  soldOut?: boolean;
};
export type SwatchPickerProps = PickBaseProps & {
  /** The colors or finishes to pick from. */
  items?: readonly Swatch[];
  /** Round, or square with round corners for a finish. */
  shape?: "round" | "square";
  /** Writes the name of the picked one beside the label. */
  showName?: boolean;
  /** What is said of one that is sold out. */
  soldOutLabel?: string;
};

const NONE: readonly Swatch[] = [];
const across = { small: "size-6", medium: "size-8", large: "size-10" };

export function SwatchPicker({
  label = "Color",
  items = NONE,
  shape = "round",
  showName = true,
  soldOutLabel = "sold out",
  size = "medium",
  ...props
}: SwatchPickerProps) {
  const round = shape === "round";
  return (
    <PickBase
      {...props}
      label={label}
      size={size}
      says={showName}
      items={items.map((item) => ({ ...item, value: item.value ?? item.name, off: item.soldOut && soldOutLabel }))}
      row={cn("flex flex-wrap", size === "small" ? "gap-1.5" : "gap-2")}
      // The line around the picked one stands clear of the color, so it shows on any of them.
      tile={(item, on) =>
        cn(
          "grid place-items-center border p-[3px] transition-[border-color] duration-150",
          across[size],
          round ? "rounded-full" : "rounded-[min(0.5rem,var(--btn-corner))]",
          on ? "border-(--btn-tone)" : "border-transparent",
          !on && !item.off && "hover:border-(--btn-faint)",
        )
      }
    >
      {(item, on) => {
        const [one, two] = typeof item.color === "string" || !item.color ? [item.color, undefined] : item.color;
        return (
          <span
            aria-hidden
            className={cn(
              "relative grid size-full place-items-center overflow-hidden border border-(--btn-line) bg-(--btn-soft) bg-cover bg-center",
              round ? "rounded-full" : "rounded-[min(0.3125rem,var(--btn-corner))]",
              item.off && "opacity-45",
            )}
            style={{
              backgroundColor: one,
              backgroundImage: item.image
                ? `url(${JSON.stringify(item.image)})`
                : two
                  ? `linear-gradient(135deg, ${one} 50%, ${two} 50%)`
                  : undefined,
            }}
          >
            {item.off ? (
              <svg
                viewBox="0 0 10 10"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full stroke-(--btn-text)"
              >
                <path d="M0 10 10 0" vectorEffect="non-scaling-stroke" />
              </svg>
            ) : (
              <span
                className={cn(
                  "grid size-4 place-items-center rounded-full bg-(--btn-panel) text-(--btn-text) transition-[opacity,scale] duration-150",
                  !on && "scale-50 opacity-0",
                  size === "small" && "size-3",
                )}
              >
                <CheckIcon weight="bold" className={size === "small" ? "size-2" : "size-2.5"} />
              </span>
            )}
          </span>
        );
      }}
    </PickBase>
  );
}
