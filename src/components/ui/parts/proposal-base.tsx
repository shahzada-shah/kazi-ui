"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { useStill } from "./button-parts";
import { dress, panel } from "./dress";
import { Reveal } from "./reveal";
import { useAsk } from "./setting-parts";
import { CheckIcon, LightbulbIcon } from "./signs";

/** What became of a suggestion. */
export type SuggestionState = "open" | "applied" | "dismissed";
export type ProposalBaseProps = Omit<ComponentProps<"div">, "title"> &
  Look & {
    /** What is suggested, in one line. */
    title?: ReactNode;
    /** The words as they are now. */
    before?: ReactNode;
    /** The words as they would be. */
    after?: ReactNode;
    /** More about it, such as a preview of your own. */
    children?: ReactNode;
    /** What became of it, when you keep it yourself. */
    state?: SuggestionState;
    /** What became of it, at the start. */
    defaultState?: SuggestionState;
    /** Runs when that changes. */
    onStateChange?: (state: SuggestionState) => void;
    /** Makes the change. With a promise it waits, and says when that failed. */
    onApply?: () => void | Promise<unknown>;
    /** Runs when someone does not want it. It then folds away. */
    onDismiss?: () => void;
    /** The sign at the front. `null` for none. */
    icon?: ReactNode;
    /** What the buttons and the messages say. */
    labels?: Partial<typeof words>;
  };

const words = {
  apply: "Apply",
  dismiss: "Dismiss",
  applied: "Applied",
  failed: "That did not work. Try again.",
  before: "Now",
  after: "Suggested",
};

export function ProposalBase({
  title = "Suggestion",
  before,
  after,
  children,
  state,
  defaultState = "open",
  onStateChange,
  onApply,
  onDismiss,
  icon = <LightbulbIcon />,
  labels,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  foot,
  end,
  ...props
}: ProposalBaseProps & {
  /** Stands under the change while it is open. */
  foot?: ReactNode;
  /** Stands beside the word that it was applied. */
  end?: (back: () => void) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const id = useId();
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const { busy, failed, ask } = useAsk();
  const [now, setNow] = useKept<SuggestionState>(state, defaultState, onStateChange);
  const small = { ...looks, size: "small" as const };
  return (
    <Reveal data-kazi="" open={now !== "dismissed"} still={still} className="w-full">
      <div
        role="group"
        aria-labelledby={`${id}-title`}
        {...props}
        {...dress({ ...looks, className, style }, panel, "@container w-full min-w-0 text-start text-sm")}
      >
        <div className="flex min-w-0 gap-3 p-4">
          {icon && (
            <span aria-hidden className="flex h-5 shrink-0 items-center text-(--btn-muted) [&_svg]:size-4">
              {now === "applied" ? <CheckIcon className="text-(--btn-tone)" /> : icon}
            </span>
          )}
          <div className="grid min-w-0 flex-1 gap-3 @md:flex @md:flex-wrap @md:items-start">
            <div className="grid min-w-0 flex-1 basis-60 gap-1.5">
              <p id={`${id}-title`} className="font-medium text-pretty">
                {title}
              </p>
              {(before !== undefined || after !== undefined) && (
                <p className="leading-relaxed text-pretty wrap-anywhere">
                  {before !== undefined && now !== "applied" && (
                    <del className="text-(--btn-muted) decoration-(--btn-faint)">
                      <span className="sr-only">{say.before}: </span>
                      {before}
                    </del>
                  )}{" "}
                  {after !== undefined && (
                    <ins className="no-underline">
                      <span className="sr-only">{say.after}: </span>
                      {after}
                    </ins>
                  )}
                </p>
              )}
              {children}
              {now === "open" && foot}
              <p
                role="status"
                className={cn("text-[0.8125rem] empty:hidden", failed ? "text-(--btn-red)" : "text-(--btn-muted)")}
              >
                {failed ? say.failed : now === "applied" ? say.applied : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {now === "open" && (
                <Button
                  {...small}
                  busy={busy}
                  onClick={() =>
                    !busy &&
                    void ask(
                      () => onApply?.(),
                      () => setNow("applied"),
                    )
                  }
                >
                  {say.apply}
                </Button>
              )}
              {now === "open" && (
                <Button
                  {...small}
                  variant="quiet"
                  disabled={busy}
                  onClick={() => {
                    setNow("dismissed");
                    onDismiss?.();
                  }}
                >
                  {say.dismiss}
                </Button>
              )}
              {now === "applied" && end?.(() => setNow("open"))}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
