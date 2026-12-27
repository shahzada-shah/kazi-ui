import { cn } from "@/lib/cn";
import { edged } from "./button-parts";

/** The surface of a note. */
export const noteShape = (variant: "ink" | "paper", keyed = false) =>
  cn(
    "w-max max-w-64 items-center gap-2.5 rounded-[min(0.5625rem,var(--btn-corner))] px-2.5 py-1.5 text-start text-[0.8125rem] leading-snug tracking-[-0.005em] text-pretty whitespace-normal",
    keyed && "pe-1.5",
    variant === "ink"
      ? "border border-transparent bg-(--btn-solid) font-medium text-(--btn-on)"
      : cn(edged, "text-(--btn-text) [--fill:var(--btn-shell)]"),
  );

/** Keys as they are on a keyboard, one cap each. */
export const Keys = ({ keys }: { keys: string }) => (
  <kbd dir="ltr" className="inline-flex shrink-0 gap-0.5 font-mono text-[0.6875rem] leading-none font-normal">
    {(keys.includes(" ") ? keys.split(" ") : (keys.match(/[⌘⇧⌥⌃⏎⌫←-↓]|[^⌘⇧⌥⌃⏎⌫←-↓]+/gu) ?? [keys])).map(
      (key, index) => (
        <span
          key={index}
          className="grid h-5 min-w-5 place-items-center rounded-[min(0.3125rem,var(--btn-corner))] bg-[color-mix(in_srgb,currentColor_13%,transparent)] px-1"
        >
          {key}
        </span>
      ),
    )}
  </kbd>
);
